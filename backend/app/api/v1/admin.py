import json
from fastapi import APIRouter, Header, HTTPException
from typing import Optional
from pydantic import BaseModel
from datetime import datetime, date, timedelta
from pathlib import Path
from app.core.config import settings
from app.services.cache import get_redis
from app.db.postgresql import (
    get_top_queries,
    get_click_stats,
    get_total_searches_today,
    get_total_visitors_today,
    get_buy_clicks_summary,   # ← নতুন
    get_buy_clicks_detail,    # ← নতুন
)
from app.services.orchestrator import SCRAPER_STATUS

router = APIRouter()

# __file__ = backend/app/api/v1/admin.py → parent.parent.parent = backend/app
SNAPSHOT_DIR = Path(__file__).resolve().parent.parent.parent / "ml" / "snapshots"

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

    total_scrapers = len(SCRAPER_STATUS)
    active_scrapers = sum(1 for s in SCRAPER_STATUS.values() if s["enabled"])

    total_scrapes_today = sum(
        1 for s in SCRAPER_STATUS.values()
        if s.get("last_run") and (
            s["last_run"].date() if isinstance(s["last_run"], datetime)
            else datetime.fromisoformat(s["last_run"]).date()
        ) == today
    )

    if today != _last_reset_date:
        _yesterday_scrape_count = total_scrapes_today
        _last_reset_date = today

    if _yesterday_scrape_count > 0:
        vs_yesterday_pct = round(
            ((total_scrapes_today - _yesterday_scrape_count) / _yesterday_scrape_count) * 100, 1
        )
    else:
        vs_yesterday_pct = 0.0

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

    top_searches = await get_top_queries(hours=24)
    total_searches_today = await get_total_searches_today()
    total_visitors_today = await get_total_visitors_today()

    return {
        "total_scrapes_today": total_scrapes_today,
        "active_scrapers": active_scrapers,
        "total_scrapers": total_scrapers,
        "cache_hit_rate": cache_hit_rate,
        "vs_yesterday_pct": vs_yesterday_pct,
        "top_searches": top_searches,
        "total_searches_today": total_searches_today,
        "total_visitors_today": total_visitors_today,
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


# ── Scraper Management ──────────────────────────────────────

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


# ── ML Trending ─────────────────────────────────────────────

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


# ── Weekly Snapshot ─────────────────────────────────────────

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

    weekly_snapshot_store = [s for s in weekly_snapshot_store if s.date != data.date]
    weekly_snapshot_store.append(data)
    weekly_snapshot_store.sort(key=lambda s: s.date)
    weekly_snapshot_store = weekly_snapshot_store[-7:]

    SNAPSHOT_DIR.mkdir(parents=True, exist_ok=True)
    snapshot_path = SNAPSHOT_DIR / f"weekly_{data.date.isoformat()}.json"
    with open(snapshot_path, "w") as f:
        json.dump(data.model_dump(mode="json"), f)

    return {"status": "ok", "date": data.date}


@router.get("/weekly-snapshot")
async def get_weekly_snapshot(x_admin_key: str = Header(...)):
    verify_admin(x_admin_key)

    bd_today = (datetime.utcnow() + timedelta(hours=6)).date().isoformat()

    snapshot_files = sorted(SNAPSHOT_DIR.glob("weekly_*.json")) if SNAPSHOT_DIR.exists() else []

    if snapshot_files:
        snapshots = []
        for path in snapshot_files:
            try:
                with open(path, "r") as f:
                    data = json.load(f)
                    if data["date"] != bd_today:
                        snapshots.append(data)
            except (json.JSONDecodeError, OSError):
                continue
        snapshots.sort(key=lambda s: s["date"])
        return snapshots[-7:]

    return [s for s in weekly_snapshot_store if s.date.isoformat() != bd_today]


# ── Click Stats (existing) ──────────────────────────────────

@router.get("/click-stats")
async def get_click_stats_endpoint(days: int = 7, x_admin_key: str = Header(...)):
    verify_admin(x_admin_key)
    return await get_click_stats(days=days)


# ── Buy-Click Endpoints (P5 Dashboard) ─────────────────────

@router.get("/buy-clicks/summary")
async def get_buy_clicks_summary_endpoint(days: int = 7, x_admin_key: str = Header(...)):
    """
    Retailer-wise click count + vs_previous_window_pct.
    ?days=1 → daily, ?days=7 → weekly (default)
    P5 dashboard-এর summary card/chart-এর জন্য।
    """
    verify_admin(x_admin_key)
    return await get_buy_clicks_summary(days=days)


@router.get("/buy-clicks")
async def get_buy_clicks_detail_endpoint(days: int = 7, x_admin_key: str = Header(...)):
    """
    Product + retailer wise click count table।
    ?days=1 → daily, ?days=7 → weekly (default)
    P5 dashboard-এর detail table-এর জন্য। Top 100 by click count।
    """
    verify_admin(x_admin_key)
    return await get_buy_clicks_detail(days=days)