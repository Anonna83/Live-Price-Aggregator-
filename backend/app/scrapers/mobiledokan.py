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

            # next page আছে কিনা
            next_page = soup.select_one(f"a[href*='page={page+1}']")
            if not next_page:
                break

            page += 1
            await asyncio.sleep(0.5)

    return all_urls


async def get_phone_specs(session: aiohttp.ClientSession, url: str) -> dict:
    try:
        async with session.get(url, headers=HEADERS) as resp:
            if resp.status != 200:
                return {}
            html = await resp.text()
    except Exception:
        return {}

    soup = BeautifulSoup(html, "lxml")

    # সব specs collect
    all_specs = {}
    for table in soup.select("table.spec-grp-tbl"):
        for row in table.select("tr"):
            cells = row.select("td")
            if len(cells) == 2:
                key = cells[0].text.strip()
                val = cells[1].text.strip()
                if key not in all_specs:  # first occurrence নাও
                    all_specs[key] = val

    # camera — subgroup aware
    rear_camera = "N/A"
    front_camera = "N/A"
    for row in soup.select(".row.mb-2"):
        header = row.select_one("h3")
        if header and "Camera" in header.text:
            current_group = None
            for elem in row.select(".subgroup, tr"):
                if "subgroup" in elem.get("class", []):
                    current_group = elem.text.strip()
                elif elem.name == "tr":
                    cells = elem.select("td")
                    if len(cells) == 2 and cells[0].text.strip() == "Resolution":
                        if current_group and "Selfie" in current_group:
                            front_camera = cells[1].text.strip()
                        elif current_group and "Primary" in current_group:
                            rear_camera = cells[1].text.strip()
            break

    # image
    img_tag = soup.select_one(".featured-img-container .swiper-slide-active img")
    
    # Fallback to any image in the featured container if swiper hasn't initialized
    if not img_tag:
        img_tag = soup.select_one(".featured-img-container img")
        
    image_url = ""
    if img_tag:
        # Check data-src (for lazy loading) then src
        image_url = img_tag.get("data-src") or img_tag.get("src") or ""

    slug = url.rstrip("/").split("/")[-1]

    def get(key):
        return all_specs.get(key, "N/A")

    def extract_int(text):
        m = re.search(r"(\d+)", str(text))
        return int(m.group(1)) if m else 0

    # storage options
    storage_options = [int(s) for s in re.findall(r"(\d+)\s*GB", get("Internal Storage"))]

    # connectivity
    parts = []
    network = get("Network")
    if network != "N/A":
        parts.append(network)
    if "Wi-Fi" in get("WLAN") or "WiFi" in get("WLAN"):
        parts.append("WiFi")
    if get("NFC") == "Yes":
        parts.append("NFC")
    connectivity = ", ".join(parts)

    # dimensions
    h, w, t = get("Height"), get("Width"), get("Thickness")
    dimensions = f"{h} x {w} x {t}" if h != "N/A" else "N/A"

    # price
    price_raw = get("Price In Bangladesh")
    if price_raw == "N/A":
        price_raw = get("Unofficial Price")
    price_match = re.search(r"[\d,]+", price_raw.replace(" ", ""))
    launch_price = int(price_match.group().replace(",", "")) if price_match else 0

    # release year
    year_match = re.search(r"(\d{4})", get("Release Date"))
    release_year = int(year_match.group(1)) if year_match else 0

    # os
    os_name = get("Operating System")
    os_ver = get("OS Version")
    os = f"{os_name} {os_ver}".strip() if os_ver != "N/A" else os_name

    result = {
        "slug": slug,
        "brand": get("Brand"),
        "model": get("Model"),
        "display": f"{get('Screen Size')} {get('Display Type')}".strip(),
        "processor": get("Chipset"),
        "ram_gb": extract_int(get("RAM")),
        "storage_options": storage_options if storage_options else [extract_int(get("Internal Storage"))],
        "rear_camera": rear_camera,
        "front_camera": front_camera,
        "battery_mah": extract_int(get("Capacity")),
        "os": os,
        "connectivity": connectivity,
        "dimensions": dimensions,
        "weight_grams": extract_int(get("Weight")),
        "launch_price_bdt": launch_price,
        "release_year": release_year,
        "image_url": image_url,
    }

    return result if result["brand"] != "N/A" else {}


async def run_mobiledokan_scraper():
    all_phones = []

    async with aiohttp.ClientSession() as session:
        # Step 1: সব URLs collect করো
        print("Collecting phone URLs...")
        urls = await get_all_phone_urls(session)
        print(f"\nTotal phones found: {len(urls)}")

        # Step 2: প্রতিটার specs নাও
        print("\nScraping specs...")
        for i, url in enumerate(urls):
            slug = url.rstrip("/").split("/")[-1]
            specs = await get_phone_specs(session, url)
            if specs:
                all_phones.append(specs)
                print(f"[{i+1}/{len(urls)}] ✅ {specs['brand']} {specs['model']}")
            else:
                print(f"[{i+1}/{len(urls)}] ❌ Failed: {slug}")

            await asyncio.sleep(0.3)  # rate limiting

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

