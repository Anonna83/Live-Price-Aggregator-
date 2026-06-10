from fastapi import APIRouter, Header, HTTPException
from app.core.config import settings
from app.services.cache import get_redis
from app.db.postgresql import get_top_queries

router = APIRouter()

def verify_admin(x_admin_key: str = Header(...)):
    if x_admin_key != settings.admin_secret_key:
        raise HTTPException(status_code=401, detail="Unauthorized")

@router.get("/metrics")
async def get_metrics(x_admin_key: str = Header(...)):
    verify_admin(x_admin_key)
    rows = await get_top_queries(hours=24)
    return {"top_searches": rows}

@router.delete("/cache/flush")
async def flush_cache(x_admin_key: str = Header(...)):
    verify_admin(x_admin_key)
    try:
        r = await get_redis()
        await r.flushdb()
        return {"status": "cache flushed"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))