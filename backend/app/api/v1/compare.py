from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from app.db.mongo_client import get_phone_specs, format_phone_specs_for_frontend
from app.api.v1.phones import fetch_prices_with_fallback

router = APIRouter()

async def build_model_result(slug: str, key: str):
    specs = await get_phone_specs(slug)
    prices = await fetch_prices_with_fallback(slug, specs) if specs else []
    lowest = prices[0]["price"] if prices else None

    return key, {
        "slug": slug,
        "title": specs.get("model") if specs else None,
        "brand": specs.get("brand") if specs else None,
        "specs": format_phone_specs_for_frontend(specs) if specs else {},
        "lowest_price_bdt": lowest,
        "found": specs is not None
    }

@router.get("/compare")
async def compare(
    phones: Optional[str] = Query(None, description="Comma-separated slugs, e.g. ?phones=slug1,slug2"),
    m1: Optional[str] = Query(None, description="Deprecated: use ?phones instead"),
    m2: Optional[str] = Query(None, description="Deprecated: use ?phones instead"),
):
    if phones:
        slugs = [s.strip() for s in phones.split(",") if s.strip()]
    elif m1 and m2:
        slugs = [m1, m2]
    else:
        raise HTTPException(
            status_code=400,
            detail="Provide ?phones=slug1,slug2 (preferred) or ?m1=...&m2=... (deprecated)"
        )

    if len(slugs) < 2:
        raise HTTPException(status_code=400, detail="At least 2 phone slugs required for comparison")

    # Currently only 2-way comparison supported
    slug1, slug2 = slugs[0], slugs[1]

    _, model1 = await build_model_result(slug1, "model1")
    _, model2 = await build_model_result(slug2, "model2")

    if not model1["found"] and not model2["found"]:
        raise HTTPException(status_code=404, detail="Both models not found")

    return {
        "model1": model1,
        "model2": model2
    }