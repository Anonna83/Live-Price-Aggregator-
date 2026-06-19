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
            CREATE TABLE IF NOT EXISTS click_events (
                id SERIAL PRIMARY KEY,
                type VARCHAR(50) NOT NULL,
                query TEXT NOT NULL,
                product_id VARCHAR(100) NOT NULL,
                site VARCHAR(100) NOT NULL,
                clicked_at TIMESTAMPTZ NOT NULL,
                created_at TIMESTAMPTZ DEFAULT NOW()
            )
        """)
        await conn.execute("CREATE INDEX IF NOT EXISTS idx_click_events_site ON click_events(site)")
        await conn.execute("CREATE INDEX IF NOT EXISTS idx_click_events_query ON click_events(query)")
        await conn.execute("CREATE INDEX IF NOT EXISTS idx_click_events_clicked_at ON click_events(clicked_at)")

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

<<<<<<< HEAD

# ── IP Hashing ──────────────────────────────────────────────
=======
# ── IP Hashing (DB-10) ──────────────────────────────────────
>>>>>>> b13a7d9c3213c7dbedb30a986353dbd3865ae2ef

def hash_ip(ip: str) -> str:
    salt = os.getenv("SERVER_SALT", "default_salt")
    raw = f"{ip}{salt}"
    return hashlib.sha256(raw.encode()).hexdigest()


# ── Write Functions ─────────────────────────────────────────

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


async def log_click_event(
    event_type: str,
    query: str,
    product_id: str,
    site: str,
    clicked_at
) -> None:
    if _pool is None:
        return

    async with _pool.acquire() as conn:
        await conn.execute("""
            INSERT INTO click_events
                (type, query, product_id, site, clicked_at)
            VALUES ($1, $2, $3, $4, $5)
        """, event_type, query, product_id, site, clicked_at)


async def log_scraper_health(
    scraper_name: str,
    status: str,
    result_count: int,
    response_time_ms: int,
    error_message: str = None
) -> None:
    if _pool is None:
        return

    async with _pool.acquire() as conn:
        await conn.execute("""
            INSERT INTO scraper_health
                (scraper_name, status, result_count, response_time_ms, error_message)
            VALUES ($1, $2, $3, $4, $5)
        """, scraper_name, status, result_count, response_time_ms, error_message)


# ── Read Functions ──────────────────────────────────────────

async def get_top_queries(hours: int = 24) -> list:
    """Calendar-day based (UTC midnight থেকে আজ পর্যন্ত), rolling window না।"""
    if _pool is None:
        return []

    async with _pool.acquire() as conn:
        rows = await conn.fetch("""
            SELECT norm_query, COUNT(*) as count
            FROM search_logs
            WHERE created_at >= CURRENT_DATE
            GROUP BY norm_query
            ORDER BY count DESC
            LIMIT 10
        """)

    return [{"query": r["norm_query"], "count": r["count"]} for r in rows]


async def get_total_searches_today() -> int:
    if _pool is None:
        return 0

    async with _pool.acquire() as conn:
        count = await conn.fetchval("""
            SELECT COUNT(*) FROM search_logs
            WHERE created_at >= CURRENT_DATE
              AND created_at < CURRENT_DATE + INTERVAL '1 day'
        """)

    return count or 0


async def get_total_visitors_today() -> int:
    if _pool is None:
        return 0

    async with _pool.acquire() as conn:
        count = await conn.fetchval("""
            SELECT COUNT(DISTINCT ip_hash) FROM search_logs
            WHERE created_at >= CURRENT_DATE
              AND created_at < CURRENT_DATE + INTERVAL '1 day'
              AND ip_hash IS NOT NULL
        """)

    return count or 0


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


async def get_scraper_health() -> list:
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


async def get_click_stats(days: int = 7) -> dict:
    """
    days=1  → calendar day (CURRENT_DATE, UTC midnight থেকে) — rolling না
    days>1  → rolling window (last N days)
    """
    if _pool is None:
        return {"total_clicks": 0, "by_site": {}, "by_query": [], "date_range": None}

    if days == 1:
        date_filter = "clicked_at >= CURRENT_DATE"
        params = []
    else:
        date_filter = "clicked_at > NOW() - INTERVAL '1 day' * $1"
        params = [days]

    async with _pool.acquire() as conn:
        totals = await conn.fetchrow(f"""
            SELECT COUNT(*) as total, MIN(clicked_at) as min_date, MAX(clicked_at) as max_date
            FROM click_events
            WHERE {date_filter}
        """, *params)

        site_rows = await conn.fetch(f"""
            SELECT site, COUNT(*) as count FROM click_events
            WHERE {date_filter}
            GROUP BY site ORDER BY count DESC
        """, *params)

        query_rows = await conn.fetch(f"""
            SELECT query, COUNT(*) as count FROM click_events
            WHERE {date_filter}
            GROUP BY query ORDER BY count DESC LIMIT 10
        """, *params)

    date_range = None
    if totals["min_date"] and totals["max_date"]:
        date_range = f"{totals['min_date'].date()} to {totals['max_date'].date()}"

    return {
        "total_clicks": totals["total"] or 0,
        "by_site": {r["site"]: r["count"] for r in site_rows},
        "by_query": [{"query": r["query"], "clicks": r["count"]} for r in query_rows],
        "date_range": date_range
    }