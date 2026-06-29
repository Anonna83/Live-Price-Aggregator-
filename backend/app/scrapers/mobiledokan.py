import asyncio
import aiohttp
import json
import re
import os
from bs4 import BeautifulSoup

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    "Referer": "https://www.mobiledokan.com/",
}


async def get_all_phone_urls(session: aiohttp.ClientSession) -> list[str]:
    base_urls = [
        "https://www.mobiledokan.com/official-mobile-phones",
        "https://www.mobiledokan.com/unofficial-mobile-phones",
    ]
    all_urls = []
    seen = set()

    for base in base_urls:
        page = 1
        while True:
            url = f"{base}?type=mobile&page={page}"
            print(f"Fetching list: {url}")
            try:
                async with session.get(url, headers=HEADERS) as resp:
                    if resp.status != 200:
                        break
                    html = await resp.text()
            except Exception as e:
                print(f"Error: {e}")
                break

            soup = BeautifulSoup(html, "lxml")
            links = soup.select("#productCardContainer a[href*='/mobile/']")

            if not links:
                break

            new_found = 0
            for link in links:
                href = link.get("href", "")
                if href and href not in seen:
                    seen.add(href)
                    all_urls.append(href)
                    new_found += 1

            print(f"  Page {page}: {new_found} new phones")

            next_page = soup.select_one(f"a[href*='page={page+1}']")
            if not next_page:
                break

            page += 1
            await asyncio.sleep(0.5)

    return all_urls


def extract_int(text: str) -> int:
    m = re.search(r"(\d+)", str(text))
    return int(m.group(1)) if m else 0


def extract_float(text: str) -> float:
    m = re.search(r"([\d]+(?:\.\d+)?)", str(text))
    return float(m.group(1)) if m else 0.0


async def get_phone_specs(session: aiohttp.ClientSession, url: str) -> dict:
    try:
        async with session.get(url, headers=HEADERS) as resp:
            if resp.status != 200:
                return {}
            html = await resp.text()
    except Exception:
        return {}

    soup = BeautifulSoup(html, "lxml")

    # ── Collect ALL specs into a flat dict ────────────────────────────────────
    all_specs = {}
    for table in soup.select("table.spec-grp-tbl"):
        for row in table.select("tr"):
            cells = row.select("td")
            if len(cells) == 2:
                key = cells[0].text.strip()
                val = cells[1].text.strip()
                # Collapse whitespace / SVG noise
                val = re.sub(r"\s+", " ", val).strip()
                if key not in all_specs:
                    all_specs[key] = val

    def get(key: str) -> str:
        return all_specs.get(key, "N/A")

    # ── Camera — subgroup-aware ───────────────────────────────────────────────
    camera_data: dict[str, dict] = {}
    for row in soup.select(".row.mb-2"):
        header = row.select_one("h3")
        if not (header and "Camera" in header.text):
            continue

        current_group = None
        for elem in row.select(".subgroup, tr"):
            if "subgroup" in elem.get("class", []):
                current_group = elem.text.strip()
                camera_data.setdefault(current_group, {})
            elif elem.name == "tr" and current_group:
                cells = elem.select("td")
                if len(cells) == 2:
                    k = cells[0].text.strip()
                    v = re.sub(r"\s+", " ", cells[1].text.strip())
                    camera_data[current_group][k] = v
        break

    def cam(group_keyword: str, key: str) -> str:
        for g, data in camera_data.items():
            if group_keyword.lower() in g.lower():
                return data.get(key, "N/A")
        return "N/A"

    # ── Image ─────────────────────────────────────────────────────────────────
    img_tag = soup.select_one(".featured-img-container .swiper-slide-active img")
    if not img_tag:
        img_tag = soup.select_one(".featured-img-container img")
    image_url = ""
    if img_tag:
        image_url = img_tag.get("data-src") or img_tag.get("src") or ""

    # ── Derived helpers ───────────────────────────────────────────────────────
    slug = url.rstrip("/").split("/")[-1]

    storage_options = [int(s) for s in re.findall(r"(\d+)\s*GB", get("Internal Storage"))]

    price_raw = get("Price In Bangladesh")
    if price_raw == "N/A":
        price_raw = get("Unofficial Price")
    price_match = re.search(r"[\d,]+", price_raw.replace(" ", ""))
    launch_price = int(price_match.group().replace(",", "")) if price_match else 0

    year_match = re.search(r"(\d{4})", get("Release Date"))
    release_year = int(year_match.group(1)) if year_match else 0

    os_name = get("Operating System")
    os_ver = get("OS Version")
    os_full = f"{os_name} {os_ver}".strip() if os_ver != "N/A" else os_name

    h, w, t = get("Height"), get("Width"), get("Thickness")
    dimensions = f"{h} x {w} x {t}" if h != "N/A" else "N/A"

    connectivity_parts = []
    network = get("Network")
    if network != "N/A":
        connectivity_parts.append(network)
    wlan = get("WLAN")
    if "Wi-Fi" in wlan or "WiFi" in wlan:
        connectivity_parts.append(wlan)
    if get("NFC") not in ("N/A", "No"):
        connectivity_parts.append("NFC")
    connectivity = ", ".join(connectivity_parts)

    # ── Build full result ─────────────────────────────────────────────────────
    result = {
        # ── Identity
        "slug": slug,
        "url": url,

        # ── General
        "brand": get("Brand"),
        "model": get("Model"),
        "device_type": get("Device Type"),
        "release_date": get("Release Date"),
        "release_year": release_year,
        "status": get("Status"),
        "made_by": get("Made By"),

        # ── Hardware & Software
        "os": os_full,
        "os_name": os_name,
        "os_version": os_ver,
        "chipset": get("Chipset"),
        "cpu": get("CPU"),
        "cpu_cores": get("CPU Cores"),
        "architecture": get("Architecture"),
        "fabrication": get("Fabrication"),
        "gpu": get("GPU"),

        # ── Display
        "display_type": get("Display Type"),
        "screen_size_inches": extract_float(get("Screen Size")),
        "screen_size_raw": get("Screen Size"),
        "resolution": get("Resolution"),
        "aspect_ratio": get("Aspect Ratio"),
        "pixel_density_ppi": extract_int(get("Pixel Density")),
        "screen_to_body_ratio": get("Screen to Body Ratio"),
        "screen_protection": get("Screen Protection"),
        "bezel_less": get("Bezel-less Display"),
        "touch_screen": get("Touch Screen"),
        "brightness_nits": extract_int(get("Brightness")),
        "hdr_support": get("HDR 10 / HDR + support"),
        "refresh_rate_hz": extract_int(get("Refresh Rate")),
        "notch": get("Notch"),

        # ── Primary Camera
        "rear_camera_setup": cam("Primary", "Camera Setup"),
        "rear_camera": cam("Primary", "Resolution"),
        "rear_camera_sensor": cam("Primary", "Sensor"),
        "rear_camera_autofocus": cam("Primary", "Autofocus"),
        "rear_camera_ois": cam("Primary", "OIS"),
        "rear_camera_flash": cam("Primary", "Flash"),
        "rear_camera_image_resolution": cam("Primary", "Image Resolution"),
        "rear_camera_aperture": cam("Primary", "Aperture"),
        "rear_camera_zoom": cam("Primary", "Zoom"),
        "rear_camera_shooting_modes": cam("Primary", "Shooting Modes"),
        "rear_camera_features": cam("Primary", "Camera Features"),
        "rear_camera_video": cam("Primary", "Video Recording"),
        "rear_camera_video_fps": cam("Primary", "Video FPS"),

        # ── Selfie Camera
        "front_camera_setup": cam("Selfie", "Camera Setup"),
        "front_camera": cam("Selfie", "Resolution"),
        "front_camera_aperture": cam("Selfie", "Aperture"),
        "front_camera_video": cam("Selfie", "Video Recording"),
        "front_camera_video_fps": cam("Selfie", "Video FPS"),

        # ── Design
        "height_mm": extract_float(get("Height")),
        "width_mm": extract_float(get("Width")),
        "thickness_mm": get("Thickness"),   # may have per-color variants
        "weight_grams": extract_int(get("Weight")),
        "dimensions": dimensions,
        "build": get("Build"),
        "colors": get("Colors"),
        "waterproof": get("Waterproof"),
        "ip_rating": get("IP Rating"),
        "ruggedness": get("Ruggedness"),

        # ── Battery
        "battery_type": get("Battery type"),
        "battery_mah": extract_int(get("Capacity")),
        "wireless_charging": get("Wireless Charging"),
        "quick_charging": get("Quick Charging"),
        "reverse_charging": get("Reverse Charging"),
        "battery_removable": get("Placement"),
        "usb_type": get("USB Type-C"),

        # ── Memory
        "internal_storage_gb": storage_options if storage_options else [extract_int(get("Internal Storage"))],
        "storage_type": get("Storage Type"),
        "usb_otg": get("USB OTG"),
        "ram_gb": extract_int(get("RAM")),
        "ram_type": get("RAM Type"),

        # ── Network & Connectivity
        "network": get("Network"),
        "sim_slot": get("SIM Slot"),
        "sim_size": get("SIM Size"),
        "edge": get("EDGE"),
        "gprs": get("GPRS"),
        "volte": get("VoLTE"),
        "speed": get("Speed"),
        "wlan": get("WLAN"),
        "bluetooth": get("Bluetooth"),
        "gps": get("GPS"),
        "wifi_hotspot": get("Wi-fi Hotspot"),
        "nfc": get("NFC"),
        "usb": get("USB"),
        "connectivity": connectivity,

        # ── Sensors & Security
        "sensors": get("Light Sensor"),
        "fingerprint_sensor": get("Fingerprint Sensor"),
        "fingerprint_position": get("Finger Sensor Position"),
        "fingerprint_type": get("Finger Sensor Type"),
        "face_unlock": get("Face Unlock"),

        # ── Multimedia
        "loudspeaker": get("Loudspeaker"),
        "audio_jack": get("Audio Jack"),
        "video_capabilities": get("Video"),

        # ── Pricing
        "launch_price_bdt": launch_price,

        # ── Media
        "image_url": image_url,
    }

    return result if result["brand"] != "N/A" else {}


async def run_mobiledokan_scraper():
    all_phones = []

    async with aiohttp.ClientSession() as session:
        print("Collecting phone URLs...")
        urls = await get_all_phone_urls(session)
        print(f"\nTotal phones found: {len(urls)}")

        print("\nScraping specs...")
        for i, url in enumerate(urls):
            slug = url.rstrip("/").split("/")[-1]
            specs = await get_phone_specs(session, url)
            if specs:
                all_phones.append(specs)
                print(f"[{i+1}/{len(urls)}] ✅ {specs['brand']} {specs['model']}")
            else:
                print(f"[{i+1}/{len(urls)}] ❌ Failed: {slug}")

            await asyncio.sleep(0.3)


    # JSON save করো
    output_dir = "backend/data"
    file_path = os.path.join(output_dir, "phone_specs.json")

    # Create the directory if it doesn't exist
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)

    # JSON save
    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(all_phones, f, indent=2, ensure_ascii=False)

    print(f"\n✅ Total scraped: {len(all_phones)}")
    print(f"📂 Data saved to: {file_path}")
    return all_phones
