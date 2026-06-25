from app.db.mongo_client import suggest_phones
from app.db.postgresql import get_trending
from app.ml.query_correction import correct_query


async def get_suggestions(q: str, limit: int = 8) -> dict:
    q = (q or "").strip()
    if not q:
        return {
            "query": q,
            "normalized_query": q,
            "suggestions": [],
            "has_correction": False,
        }

    matches = await suggest_phones(q, limit=limit)
    if matches:
        return {
            "query": q,
            "normalized_query": q,
            "suggestions": [_format_match(m) for m in matches],
            "has_correction": False,
        }

    corrected_query = await correct_query(q)
    if corrected_query:
        matches = await suggest_phones(corrected_query, limit=limit)
        if matches:
            return {
                "query": q,
                "normalized_query": corrected_query,
                "suggestions": [_format_match(m) for m in matches],
                "has_correction": True,
            }

    return {
        "query": q,
        "normalized_query": q,
        "suggestions": await _popular_fallback(),
        "has_correction": False,
    }


async def _popular_fallback() -> list:
    trending = await get_trending(limit=5)
    return [
        {
            "text": t["query"],
            "type": "related",
            "product_slug": None,
            "image_url": None,
            "brand": None,
        }
        for t in trending
    ]


def _format_match(phone: dict) -> dict:
    brand = (phone.get("brand") or "").strip()
    model = (phone.get("model") or phone.get("slug") or "Unknown").strip()
    if brand and brand.lower() not in model.lower():
        display_name = f"{brand} {model}".strip()
    else:
        display_name = model

    return {
        "text": display_name,
        "type": "product",
        "product_slug": phone.get("slug"),
        "image_url": phone.get("image_url"),
        "brand": brand,
    }