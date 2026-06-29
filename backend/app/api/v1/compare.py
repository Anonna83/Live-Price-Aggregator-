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

    connectivity = specs.get("connectivity") if specs else None
    dimensions = specs.get("dimensions") if specs else None
    release_year = str(specs.get("release_year")) if specs and specs.get("release_year") else None
    os_info = specs.get("os") if specs else None
    weight = f'{specs.get("weight_grams")}g' if specs and specs.get("weight_grams") else None

    return {
        "id": slug,
        "slug": slug,
        "product_title": specs.get("model") if specs else slug,
        "brand": specs.get("brand") if specs else None,
        "image_url": specs.get("image_url") if specs else None,
        "processor": formatted_specs.get("processor"),
        "ram": formatted_specs.get("ram"),
        "storage": formatted_specs.get("storage"),
        "display": formatted_specs.get("display"),
        "camera": formatted_specs.get("camera"),
        "battery": formatted_specs.get("battery"),
        "os": os_info,
        "connectivity": connectivity,
        "dimensions": dimensions,
        "release_year": release_year,
        "weight": weight,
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