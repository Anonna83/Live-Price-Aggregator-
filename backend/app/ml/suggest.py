import time
from rapidfuzz import fuzz, process
from app.db.mongo_client import suggest_phones, get_brands
from app.db.postgresql import get_trending

FUZZY_MATCH_THRESHOLD = 70
BRAND_CACHE_TTL_SECONDS = 300

_brand_cache: list[str] = []
_brand_cache_updated_at: float = 0.0


async def _get_cached_brand_names() -> list:
    global _brand_cache, _brand_cache_updated_at
    now = time.monotonic()
    if _brand_cache and (now - _brand_cache_updated_at) < BRAND_CACHE_TTL_SECONDS:
        return _brand_cache
    brands_data = await get_brands()
    if not brands_data:
        return _brand_cache  # empty হলে stale cache রাখো, update করো না
    _brand_cache = [b["brand"] for b in brands_data]
    _brand_cache_updated_at = now
    return _brand_cache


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

    corrected_query = await _try_correct_query(q)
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


async def _try_correct_query(q: str) -> str | None:
    brand_names = await _get_cached_brand_names()
    if not brand_names:
        return None

    tokens = q.split()
    corrected_tokens = []
    changed = False

    for token in tokens:
        if token.isdigit():
            corrected_tokens.append(token)
            continue
        best_match = process.extractOne(token, brand_names, scorer=fuzz.WRatio)
        if (
            best_match
            and best_match[1] >= FUZZY_MATCH_THRESHOLD
            and best_match[0].lower() != token.lower()
        ):
            corrected_tokens.append(best_match[0])
            changed = True
        else:
            corrected_tokens.append(token)

    if not changed:
        return None
    return " ".join(corrected_tokens)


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