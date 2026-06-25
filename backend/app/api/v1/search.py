from fastapi import APIRouter, Query, Request
from fastapi.responses import StreamingResponse
from slowapi import Limiter
from slowapi.util import get_remote_address
from app.services.orchestrator import run_all_scrapers_streaming
from app.services.cache import get_cached, set_cached
from app.services.search_logger import log_search
from app.services.fuzzy_matcher import normalize
from app.api.v1.redirect import register_url
from app.ml.suggest import get_suggestions
from app.ml.query_correction import correct_query
import json, hashlib

limiter = Limiter(key_func=get_remote_address)
router = APIRouter()

EXCLUDED_SLUG_KEYWORDS = [
    "3g", "3gs", "iphone-4", "iphone-5", "iphone-6", "iphone-7", "iphone-8",
    "iphone-x-", "iphone-xr", "iphone-xs", "iphone-se-1", "iphone-se-2",
    "galaxy-s5", "galaxy-s6", "galaxy-s7", "galaxy-s8", "galaxy-s9",
    "nokia", "symbian"
]

def is_outdated(slug: str) -> bool:
    if not slug:
        return False
    slug_lower = slug.lower()
    return any(kw in slug_lower for kw in EXCLUDED_SLUG_KEYWORDS)


def pick_best_product(cached_results: list) -> dict | None:
    valid = [
        r for r in cached_results
        if r.get("price_bdt", 0) > 0
        and not is_outdated(r.get("base_model_slug", ""))
    ]

    if not valid:
        valid = [r for r in cached_results if r.get("price_bdt", 0) > 0]

    if not valid:
        return None

    in_stock = [r for r in valid if r.get("availability") == "in_stock"]
    pool = in_stock if in_stock else valid

    pool_sorted = sorted(pool, key=lambda x: x.get("match_score", 0), reverse=True)

    top_matches = pool_sorted[:10]
    prices = sorted([r["price_bdt"] for r in top_matches])
    median_price = prices[len(prices) // 2]

    best = min(top_matches, key=lambda x: abs(x["price_bdt"] - median_price))

    return {
        "name": best.get("product_title"),
        "slug": best.get("base_model_slug"),
        "price": best.get("price_bdt"),
        "productUrl": f"/product/{best.get('base_model_slug')}" if best.get("base_model_slug") else None,
        "retailer": best.get("retailer_name"),
        "image_url": best.get("image_url"),
    }


@router.get("/search")
@limiter.limit("10/minute")
async def search(request: Request, q: str = Query(..., max_length=150)):
    ip = request.client.host

    cached = await get_cached(q)
    if cached is not None:
        corrected = await correct_query(q)
        log_query = corrected if corrected else q
        was_corrected = corrected is not None
        await log_search(
            raw_query=log_query,
            norm_query=normalize(log_query),
            result_count=len(cached),
            ip=ip,
            was_corrected=was_corrected
        )
        async def cached_stream():
            for item in cached:
                yield f"data: {json.dumps(item)}\n\n"
            if not cached:
                if corrected:
                    yield f'data: {json.dumps({"type": "suggestion", "suggestions": [{"text": corrected, "type": "correction"}]})}\n\n'
            yield 'data: {"event":"done","cached":true}\n\n'
        return StreamingResponse(cached_stream(), media_type="text/event-stream")

    async def live_stream():
        serialized = []

        async for batch in run_all_scrapers_streaming(q):
            for result in batch:
                product_id = hashlib.md5(result.product_url.encode()).hexdigest()[:8]
                register_url(result.retailer_name.lower(), product_id, result.product_url)

                data = result.model_dump()
                data["scraped_at"] = result.scraped_at.isoformat()
                data["product_id"] = product_id

                serialized.append(data)
                yield f"data: {json.dumps(data)}\n\n"

        corrected = await correct_query(q)
        log_query = corrected if corrected else q
        was_corrected = corrected is not None
        await log_search(
            raw_query=log_query,
            norm_query=normalize(log_query),
            result_count=len(serialized),
            ip=ip,
            was_corrected=was_corrected
        )
        if not serialized:
            if corrected:
                yield f'data: {json.dumps({"type": "suggestion", "suggestions": [{"text": corrected, "type": "correction"}]})}\n\n'
        yield 'data: {"event":"done","cached":false}\n\n'

    return StreamingResponse(live_stream(), media_type="text/event-stream")


@router.get("/search/suggest")
@limiter.limit("30/minute")
async def search_suggest(
    request: Request,
    q: str = Query(..., min_length=1, max_length=100),
    limit: int = Query(8, le=20)
):
    results = await get_suggestions(q, limit=limit)
    return results


@router.get("/trending")
async def trending():
    from app.db.postgresql import get_trending

    rows = await get_trending(limit=10)

    result = []
    for row in rows:
        query = row["query"]
        cached_results = await get_cached(query)
        product_data = pick_best_product(cached_results) if cached_results else None

        result.append({
            "query": query,
            "count": row["count"],
            "product": product_data
        })

    return result