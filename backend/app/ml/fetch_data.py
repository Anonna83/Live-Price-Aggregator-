import asyncio
import asyncpg
import pandas as pd
from dotenv import load_dotenv
import os

load_dotenv()

POSTGRES_URL = os.getenv("POSTGRES_URL")


async def fetch_search_logs(mode: str = "daily"):
    conn = await asyncpg.connect(POSTGRES_URL)

    if mode == "daily":
        query = """
            SELECT
                id,
                norm_query,
                result_count,
                created_at
            FROM search_logs
            WHERE
                created_at >= (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Dhaka')::date
                AND created_at < (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Dhaka')::date + INTERVAL '1 day'
                AND norm_query IS NOT NULL
                AND norm_query != ''
            ORDER BY created_at DESC
        """
    else:
        query = """
            SELECT
                id,
                norm_query,
                result_count,
                created_at
            FROM search_logs
            WHERE
                created_at >= (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Dhaka')::date - INTERVAL '7 days'
                AND created_at < (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Dhaka')::date
                AND norm_query IS NOT NULL
                AND norm_query != ''
            ORDER BY created_at DESC
        """

    rows = await conn.fetch(query)
    await conn.close()

    df = pd.DataFrame(rows, columns=["id", "norm_query", "result_count", "created_at"])
    print(f"[{mode}] Fetched {len(df)} rows from search_logs")
    print(df.head())
    return df


async def main():
    print("=== Daily ===")
    await fetch_search_logs(mode="daily")
    print("\n=== Weekly ===")
    await fetch_search_logs(mode="weekly")


if __name__ == "__main__":
    asyncio.run(main())