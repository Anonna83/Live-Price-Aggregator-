from fastapi import APIRouter, Query, Request
from fastapi.responses import StreamingResponse
from slowapi import Limiter
from slowapi.util import get_remote_address
from app.services.orchestrator import run_all_scrapers
from app.services.cache import get_cached, set_cached
from app.services.search_logger import log_search
from app.services.fuzzy_matcher import normalize
from app.api.v1.redirect import register_url
import json, hashlib

limiter = Limiter(key_func=get_remote_address)
router = APIRouter()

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

        serialized = []
        for result in results:
            product_id = hashlib.md5(result.product_url.encode()).hexdigest()[:8]
            register_url(result.retailer_name.lower(), product_id, result.product_url)

            data = result.model_dump()
            data["scraped_at"] = result.scraped_at.isoformat()
            data["product_id"] = product_id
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


@router.get("/trending")
async def trending():
    from app.db.postgresql import get_trending
    rows = await get_trending(limit=10)
    return rows