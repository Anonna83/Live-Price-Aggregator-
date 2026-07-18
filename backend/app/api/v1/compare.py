from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from app.db.mongo_client import get_phone_specs, format_phone_specs_for_frontend, get_effective_price
from app.api.v1.phones import fetch_prices_with_fallback

router = APIRouter()

async def build_model_result(slug: str):
    specs = await get_phone_specs(slug)
    prices = await fetch_prices_with_fallback(slug, specs) if specs else []
    lowest = prices[0]["price"] if prices else None

    if lowest is None and specs:
        lowest = get_effective_price(specs)

    formatted_specs = format_phone_specs_for_frontend(specs) if specs else {}

    offers = [
        {
            "retailer_name": p.get("retailer_name") or p.get("shop_name") or "Unknown",
            "price_bdt": p.get("price"),
            "product_url": p.get("url") or p.get("product_url") or "#",
            "availability": p.get("availability", "in_stock")
        }
        for p in prices
    ] if prices else []

    def s(key):
        return specs.get(key) if specs else None

    weight_raw = s("weight_grams")
    battery_raw = s("battery_mah")

    return {
        # identity
        "id": slug,
        "slug": slug,
        "product_title": s("model") or slug,
        "brand": s("brand"),
        "image_url": s("image_url"),

        # display
        "display": formatted_specs.get("display"),
        "display_type": s("display_type"),
        "refresh_rate": f'{s("refresh_rate_hz")}Hz' if s("refresh_rate_hz") else None,
        "resolution": s("resolution"),
        "brightness": f'{s("brightness_nits")} nits' if s("brightness_nits") else None,
        "screen_protection": s("screen_protection"),

        # performance
        "processor": formatted_specs.get("processor"),
        "chipset": s("chipset"),
        "cpu": s("cpu"),
        "gpu": s("gpu"),
        "ram": formatted_specs.get("ram"),
        "ram_type": s("ram_type"),
        "storage": formatted_specs.get("storage"),
        "storage_type": s("storage_type"),

        # camera
        "camera": formatted_specs.get("camera"),
        "rear_camera_setup": s("rear_camera_setup"),
        "rear_camera_video": s("rear_camera_video"),
        "front_camera_setup": s("front_camera_setup"),

        # battery
        "battery": formatted_specs.get("battery"),
        "battery_mah": f'{battery_raw} mAh' if battery_raw else None,
        "quick_charging": s("quick_charging"),
        "wireless_charging": s("wireless_charging"),

        # connectivity
        "os": s("os"),
        "connectivity": s("connectivity"),
        "bluetooth": s("bluetooth"),
        "nfc": s("nfc"),
        "wlan": s("wlan"),
        "usb_type": s("usb_type"),

        # build
        "dimensions": s("dimensions"),
        "weight": f'{weight_raw}g' if weight_raw else None,
        "build": s("build"),
        "waterproof": s("waterproof"),
        "ip_rating": s("ip_rating"),
        "colors": s("colors"),

        # misc
        "release_year": str(s("release_year")) if s("release_year") else None,
        "fingerprint_sensor": s("fingerprint_sensor"),
        "fingerprint_position": s("fingerprint_position"),
        "sensors": s("sensors"),
        "audio_jack": s("audio_jack"),

        # price
        "lowest_price_bdt": lowest,
        "offers": offers,
        "found": specs is not None
    }

@router.get("/compare")
async def compare(
    phones: Optional[str] = Query(None),
    m1: Optional[str] = Query(None),
    m2: Optional[str] = Query(None),
):
    if phones:
        slugs = [s.strip() for s in phones.split(",") if s.strip()]
    elif m1 and m2:
        slugs = [m1, m2]
    else:
        raise HTTPException(status_code=400, detail="Provide ?phones=slug1,slug2 or ?m1=...&m2=...")

    if len(slugs) < 2:
        raise HTTPException(status_code=400, detail="At least 2 phone slugs required")

    result1 = await build_model_result(slugs[0])
    result2 = await build_model_result(slugs[1])

    if not result1["found"] and not result2["found"]:
        raise HTTPException(status_code=404, detail="Both models not found")

    return {
        "product1": result1,
        "product2": result2
    }