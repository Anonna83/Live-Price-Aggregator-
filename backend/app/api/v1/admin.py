from fastapi import APIRouter, Header, HTTPException
from typing import Optional
from pydantic import BaseModel
from datetime import datetime, date
from app.core.config import settings
from app.services.cache import get_redis
from app.db.postgresql import get_top_queries
from app.services.orchestrator import SCRAPER_STATUS

router = APIRouter()

# vs_yesterday tracking (in-memory, resets on restart)
_yesterday_scrape_count: int = 0
_last_reset_date: date = date.today()


def verify_admin(x_admin_key: str = Header(...)):
    if x_admin_key != settings.admin_secret_key:
        raise HTTPException(status_code=401, detail="Unauthorized")


@router.get("/metrics")
async def get_metrics(x_admin_key: str = Header(...)):
    verify_admin(x_admin_key)

    global _yesterday_scrape_count, _last_reset_date
    today = date.today()

    # ── Scraper stats ──
    total_scrapers = len(SCRAPER_STATUS)
    active_scrapers = sum(1 for s in SCRAPER_STATUS.values() if s["enabled"])

    total_scrapes_today = sum(
        1 for s in SCRAPER_STATUS.values()
        if s.get("last_run") and (
            s["last_run"].date() if isinstance(s["last_run"], datetime)
            else datetime.fromisoformat(s["last_run"]).date()
        ) == today
    )

    # নতুন দিন হলে yesterday count আপডেট করো
    if today != _last_reset_date:
        _yesterday_scrape_count = total_scrapes_today
        _last_reset_date = today

    if _yesterday_scrape_count > 0:
        vs_yesterday_pct = round(
            ((total_scrapes_today - _yesterday_scrape_count) / _yesterday_scrape_count) * 100, 1
        )
    else:
        vs_yesterday_pct = 0.0

    # ── Cache hit rate from Redis INFO ──
    cache_hit_rate = None
    try:
        r = await get_redis()
        info = await r.info("stats")
        hits = info.get("keyspace_hits", 0)
        misses = info.get("keyspace_misses", 0)
        total = hits + misses
        if total > 0:
            cache_hit_rate = round((hits / total) * 100, 1)
    except Exception:
        cache_hit_rate = None

    # ── Existing top_searches ──
    top_searches = await get_top_queries(hours=24)

    return {
        "total_scrapes_today": total_scrapes_today,
        "active_scrapers": active_scrapers,
        "total_scrapers": total_scrapers,
        "cache_hit_rate": cache_hit_rate,
        "vs_yesterday_pct": vs_yesterday_pct,
        "top_searches": top_searches,
    }


@router.delete("/cache/flush")
async def flush_cache(x_admin_key: str = Header(...)):
    verify_admin(x_admin_key)
    try:
        r = await get_redis()
        await r.flushdb()
        return {"status": "cache flushed"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# --- Scraper management ---

@router.get("/scrapers")
async def get_scrapers(x_admin_key: str = Header(...)):
    verify_admin(x_admin_key)
    return SCRAPER_STATUS


class ScraperToggle(BaseModel):
    scraper_name: str
    enabled: bool


@router.patch("/scrapers")
async def patch_scrapers(data: ScraperToggle, x_admin_key: str = Header(...)):
    verify_admin(x_admin_key)
    if data.scraper_name not in SCRAPER_STATUS:
        raise HTTPException(
            status_code=404,
            detail=f"Scraper '{data.scraper_name}' not found"
        )
    SCRAPER_STATUS[data.scraper_name]["enabled"] = data.enabled
    return {
        "status": "ok",
        "scraper_name": data.scraper_name,
        "enabled": data.enabled
    }


# --- ML Trending ---

class MLTrendingItem(BaseModel):
    query: str
    current_count: int
    baseline_mean: float
    z_score: Optional[float] = None
    is_spike: bool
    cluster_id: Optional[int] = None
    cluster_size: Optional[int] = None
    result_count: Optional[int] = None
    anomaly_score: Optional[float] = None
    intent: Optional[str] = None
    quality_label: Optional[str] = None
    velocity: Optional[float] = None
    is_regret: Optional[bool] = None
    is_dead: Optional[bool] = None
    quality_score: Optional[float] = None
    dead_severity: Optional[str] = None


ml_trending_store: list[MLTrendingItem] = []


@router.post("/trending-ml")
async def post_trending_ml(
    data: list[MLTrendingItem],
    x_admin_key: str = Header(...)
):
    verify_admin(x_admin_key)
    global ml_trending_store
    ml_trending_store = data
    return {"status": "ok", "received": len(data)}


@router.get("/trending-ml")
async def get_trending_ml(x_admin_key: str = Header(...)):
    verify_admin(x_admin_key)
    return ml_trending_store


# --- Weekly Snapshot (P5 request: admin dashboard weekly trend view) ---

class WeeklySnapshot(BaseModel):
    date: date
    generated_at: datetime
    total_clusters: int
    spike_count: int
    dead_count: int
    regret_count: int
    intent_distribution: dict[str, int] = {}
    top_queries: list[dict] = []


weekly_snapshot_store: list[WeeklySnapshot] = []


@router.post("/weekly-snapshot")
async def post_weekly_snapshot(
    data: WeeklySnapshot,
    x_admin_key: str = Header(...)
):
    verify_admin(x_admin_key)
    global weekly_snapshot_store

    # dedupe: same date এ আগের snapshot থাকলে সরিয়ে নতুনটা রাখা (latest wins)
    weekly_snapshot_store = [s for s in weekly_snapshot_store if s.date != data.date]
    weekly_snapshot_store.append(data)

    # date অনুযায়ী sort করে শেষ 7 দিনের মধ্যে cap রাখা
    weekly_snapshot_store.sort(key=lambda s: s.date)
    weekly_snapshot_store = weekly_snapshot_store[-7:]

    return {"status": "ok", "date": data.date}


@router.get("/weekly-snapshot")
async def get_weekly_snapshot(x_admin_key: str = Header(...)):
    verify_admin(x_admin_key)
    return weekly_snapshot_store