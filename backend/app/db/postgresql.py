import os
import hashlib
import asyncpg
from dotenv import load_dotenv

load_dotenv()

_pool = None


# ── Connection ──────────────────────────────────────────────

async def connect():
    global _pool
    url = os.getenv("POSTGRES_URL")
    _pool = await asyncpg.create_pool(url)
    print("✅ PostgreSQL connected")

    await _create_tables()
    print("✅ Tables ready")


async def disconnect():
    global _pool
    if _pool:
        await _pool.close()
        print("🔌 PostgreSQL disconnected")


async def _create_tables():
    async with _pool.acquire() as conn:
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS search_logs (
                id SERIAL PRIMARY KEY,
                raw_query TEXT NOT NULL,
                norm_query TEXT NOT NULL,
                result_count INTEGER,
                ip_hash VARCHAR(64),
                created_at TIMESTAMPTZ DEFAULT NOW()
            )
        """)

        await conn.execute("""
            CREATE TABLE IF NOT EXISTS click_logs (
                id SERIAL PRIMARY KEY,
                norm_query TEXT,
                retailer VARCHAR(100),
                ip_hash VARCHAR(64),
                slug TEXT,
                source VARCHAR(20) DEFAULT 'search',
                created_at TIMESTAMPTZ DEFAULT NOW()
            )
        """)

        # Existing DB-তে যদি click_logs আগের schema দিয়ে already create হয়ে থাকে,
        # উপরের CREATE TABLE তা স্পর্শ করবে না — তাই migrate করে দেওয়া হলো
        await conn.execute("""
            ALTER TABLE click_logs
            ADD COLUMN IF NOT EXISTS slug TEXT,
            ADD COLUMN IF NOT EXISTS source VARCHAR(20) DEFAULT 'search'
        """)

        await conn.execute("""
            CREATE TABLE IF NOT EXISTS daily_summary (
                id SERIAL PRIMARY KEY,
                summary_date DATE UNIQUE NOT NULL,
                total_searches INTEGER DEFAULT 0,
                unique_queries INTEGER DEFAULT 0,
                total_clicks INTEGER DEFAULT 0,
                top_queries JSONB
            )
        """)

        await conn.execute("""
            CREATE TABLE IF NOT EXISTS scraper_health (
                id SERIAL PRIMARY KEY,
                scraper_name VARCHAR(100) NOT NULL,
                last_run_at TIMESTAMPTZ DEFAULT NOW(),
                status VARCHAR(10) NOT NULL,
                result_count INTEGER DEFAULT 0,
                response_time_ms INTEGER DEFAULT 0,
                error_message TEXT
            )
        """)

# ── IP Hashing (DB-10) ──────────────────────────────────────

def hash_ip(ip: str) -> str:
    salt = os.getenv("SERVER_SALT", "default_salt")
    raw = f"{ip}{salt}"
    return hashlib.sha256(raw.encode()).hexdigest()


# ── Write Functions ───────────────────────────

async def log_search(
    raw_query: str,
    norm_query: str,
    result_count: int,
    ip_hash: str          
) -> None:
    if _pool is None:
        return

    async with _pool.acquire() as conn:
        await conn.execute("""
            INSERT INTO search_logs
                (raw_query, norm_query, result_count, ip_hash)
            VALUES ($1, $2, $3, $4)
        """, raw_query, norm_query, result_count, ip_hash)


async def log_click(
    norm_query: str,
    retailer: str,
    ip_hash: str,
    slug: str = None,
    source: str = "search"
) -> None:
    if _pool is None:
        return

    async with _pool.acquire() as conn:
        await conn.execute("""
            INSERT INTO click_logs
                (norm_query, retailer, ip_hash, slug, source)
            VALUES ($1, $2, $3, $4, $5)
        """, norm_query, retailer, ip_hash, slug, source)


# ── Read Functions ────────────────────────────

async def get_top_queries(hours: int = 24) -> list:
    if _pool is None:
        return []

    async with _pool.acquire() as conn:
        rows = await conn.fetch("""
            SELECT norm_query, COUNT(*) as count
            FROM search_logs
            WHERE created_at > NOW() - INTERVAL '1 hour' * $1
            GROUP BY norm_query
            ORDER BY count DESC
            LIMIT 10
        """, hours)

    return [{"query": r["norm_query"], "count": r["count"]} for r in rows]


async def get_daily_summary() -> dict:
    if _pool is None:
        return {}

    async with _pool.acquire() as conn:
        row = await conn.fetchrow("""
            SELECT * FROM daily_summary
            WHERE summary_date = CURRENT_DATE
        """)

    if row:
        return dict(row)
    return {"total_searches": 0, "total_clicks": 0}

async def get_trending(limit: int = 10) -> list[dict]:
    if _pool is None:
        return []

    async with _pool.acquire() as conn:
        rows = await conn.fetch("""
            SELECT norm_query AS query, COUNT(*) AS count
            FROM search_logs
            WHERE created_at > NOW() - INTERVAL '24 hours'
            GROUP BY norm_query
            ORDER BY count DESC
            LIMIT $1
        """, limit)

    return [{"query": r["query"], "count": r["count"]} for r in rows]

async def log_scraper_health(
    scraper_name: str,
    status: str,
    result_count: int,
    response_time_ms: int,
    error_message: str = None
) -> None:
    """

    Example:
        await log_scraper_health(
            scraper_name="StarTech",
            status="success",
            result_count=8,
            response_time_ms=1200
        )
        await log_scraper_health(
            scraper_name="Pickaboo",
            status="fail",
            result_count=0,
            response_time_ms=8000,
            error_message="Timeout after 8s"
        )
    """
    if _pool is None:
        return

    async with _pool.acquire() as conn:
        await conn.execute("""
            INSERT INTO scraper_health
                (scraper_name, status, result_count, response_time_ms, error_message)
            VALUES ($1, $2, $3, $4, $5)
        """, scraper_name, status, result_count, response_time_ms, error_message)


async def get_scraper_health() -> list:
    """

    Return format:
    [
        {
            "scraper_name": "StarTech",
            "last_run_at": "2026-06-08T12:00:00+00:00",
            "status": "success",
            "result_count": 8,
            "response_time_ms": 1200,
            "error_message": None
        },
        ...
    ]
    """
    if _pool is None:
        return []

    async with _pool.acquire() as conn:
        rows = await conn.fetch("""
            SELECT DISTINCT ON (scraper_name)
                scraper_name,
                last_run_at,
                status,
                result_count,
                response_time_ms,
                error_message
            FROM scraper_health
            ORDER BY scraper_name, last_run_at DESC
        """)

    return [dict(r) for r in rows]