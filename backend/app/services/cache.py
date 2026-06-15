import redis.asyncio as aioredis
import json, hashlib
from app.core.config import settings

_redis = None

async def get_redis():
    global _redis
    if _redis is None:
        _redis = aioredis.from_url(settings.redis_url)
    return _redis

def _make_key(query: str) -> str:
    normalized = query.lower().strip()
    return "search:" + hashlib.md5(normalized.encode()).hexdigest()

async def get_cached(query: str):
    try:
        r = await get_redis()
        data = await r.get(_make_key(query))
        if data:
            return json.loads(data)
    except Exception as e:
        print(f"[Cache] get failed: {e}")
    return None

async def set_cached(query: str, results: list):
    try:
        r = await get_redis()
        ttl = settings.cache_ttl_minutes * 60
        await r.setex(_make_key(query), ttl, json.dumps(results))
    except Exception as e:
        print(f"[Cache] set failed: {e}")