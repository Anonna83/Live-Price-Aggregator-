import asyncio
import asyncpg
import pandas as pd
from dotenv import load_dotenv
import os

load_dotenv()

POSTGRES_URL = os.getenv("POSTGRES_URL")

async def fetch_search_logs():
    conn = await asyncpg.connect(POSTGRES_URL)

    rows = await conn.fetch("""
        SELECT
            id,
            norm_query,
            result_count,
            created_at
        FROM search_logs
        WHERE
            created_at >= NOW() - INTERVAL '168 hours'
            AND norm_query IS NOT NULL
            AND norm_query != ''
        ORDER BY created_at DESC
    """)

    await conn.close()

    df = pd.DataFrame(rows, columns=["id", "norm_query", "result_count", "created_at"])
    print(f"Fetched {len(df)} rows from search_logs")
    print(df.head())
    return df

if __name__ == "__main__":
    asyncio.run(fetch_search_logs())