from fastapi import APIRouter, HTTPException
from app.services.cache import get_cached
from app.db.mongo_client import get_phone_specs, format_phone_specs_for_frontend

router = APIRouter()

async def get_lowest_price(slug: str) -> int | None:
    cached = await get_cached(slug.replace("-", " "))
    if cached:
        prices = [item["price_bdt"] for item in cached if item["price_bdt"] > 0]
        return min(prices) if prices else None
    return None

@router.get("/compare")
async def compare(m1: str, m2: str):
    specs1 = await get_phone_specs(m1)
    specs2 = await get_phone_specs(m2)

    if not specs1 and not specs2:
        raise HTTPException(status_code=404, detail="Both models not found")

    price1 = await get_lowest_price(m1)
    price2 = await get_lowest_price(m2)

    return {
        "model1": {
            "slug": m1,
            "title": specs1.get("model") if specs1 else None,
            "brand": specs1.get("brand") if specs1 else None,
            "specs": format_phone_specs_for_frontend(specs1) if specs1 else {},
            "lowest_price_bdt": price1,
            "found": specs1 is not None
        },
        "model2": {
            "slug": m2,
            "title": specs2.get("model") if specs2 else None,
            "brand": specs2.get("brand") if specs2 else None,
            "specs": format_phone_specs_for_frontend(specs2) if specs2 else {},
            "lowest_price_bdt": price2,
            "found": specs2 is not None
        }
    }