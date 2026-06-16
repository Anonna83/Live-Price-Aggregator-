from fastapi import APIRouter, Query, Request
from fastapi.responses import StreamingResponse
from slowapi import Limiter
from slowapi.util import get_remote_address
from app.services.orchestrator import run_all_scrapers
from app.services.cache import get_cached, set_cached
from app.services.search_logger import log_search
from app.services.fuzzy_matcher import normalize
from app.api.v1.redirect import register_url
from app.db.mongo_client import get_phone_specs
import json, hashlib
from app.db.mongo_client import get_phone_specs, suggest_phones

limiter = Limiter(key_func=get_remote_address)
router = APIRouter()

# পুরনো/irrelevant model গুলো বাদ দেওয়ার জন্য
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


async def get_image_for_slug(slug: str, image_cache: dict) -> str | None:
    """
    base_model_slug দিয়ে MongoDB থেকে image_url বের করো।
    একই request এর মধ্যে dedup করার জন্য local cache (dict) ব্যবহার করা হয়েছে,
    যাতে একই slug এর জন্য বারবার MongoDB hit না হয়।
    """
    if not slug:
        return None
    if slug in image_cache:
        return image_cache[slug]
    specs = await get_phone_specs(slug)
    image_url = specs.get("image_url") if specs else None
    image_cache[slug] = image_url
    return image_url


def pick_best_product(cached_results: list) -> dict | None:
    """
    Trending এর জন্য সবচেয়ে relevant product বেছে নাও।
    Priority: in_stock > match_score বেশি > পুরনো model বাদ > মাঝামাঝি দাম
    """
    valid = [
        r for r in cached_results
        if r.get("price_bdt", 0) > 0
        and not is_outdated(r.get("base_model_slug", ""))
    ]

    if not valid:
        # সব outdated হলে অন্তত in_stock টা দাও
        valid = [r for r in cached_results if r.get("price_bdt", 0) > 0]

    if not valid:
        return None

    # in_stock কে priority দাও
    in_stock = [r for r in valid if r.get("availability") == "in_stock"]
    pool = in_stock if in_stock else valid

    # match_score দিয়ে sort করো, তারপর মাঝামাঝি দামেরটা নাও
    pool_sorted = sorted(pool, key=lambda x: x.get("match_score", 0), reverse=True)

    # top match_score গুলোর মধ্যে median price এর কাছের টা নাও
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
    if cached:
        await log_search(
            raw_query=q,
            norm_query=normalize(q),
            result_count=len(cached),
            ip=ip
        )
        async def cached_stream():
            for item in cached:
                yield f"data: {json.dumps(item)}\n\n"
            yield 'data: {"event":"done","cached":true}\n\n'
        return StreamingResponse(cached_stream(), media_type="text/event-stream")

    async def live_stream():
        results = await run_all_scrapers(q)

        image_cache: dict = {}
        serialized = []
        for result in results:
            product_id = hashlib.md5(result.product_url.encode()).hexdigest()[:8]
            register_url(result.retailer_name.lower(), product_id, result.product_url)

            data = result.model_dump()
            data["scraped_at"] = result.scraped_at.isoformat()
            data["product_id"] = product_id

            # MongoDB থেকে image_url enrich করো (base_model_slug দিয়ে)
            data["image_url"] = await get_image_for_slug(data.get("base_model_slug"), image_cache)

            serialized.append(data)
            yield f"data: {json.dumps(data)}\n\n"

        await set_cached(q, serialized)
        await log_search(
            raw_query=q,
            norm_query=normalize(q),
            result_count=len(results),
            ip=ip
        )
        yield 'data: {"event":"done","cached":false}\n\n'

    return StreamingResponse(live_stream(), media_type="text/event-stream")

@router.get("/search/suggest")
@limiter.limit("30/minute")
async def search_suggest(
    request: Request,
    q: str = Query(..., min_length=1, max_length=100),
    limit: int = Query(8, le=20)
):
    """SSE না — সাধারণ JSON, কোনো scraper/price fetch হয় না, শুধু MongoDB name-match।"""
    results = await suggest_phones(q, limit=limit)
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