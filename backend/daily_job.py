import asyncio
import json
import os
import asyncpg
import pandas as pd
from datetime import date
from dotenv import load_dotenv

load_dotenv()


async def run_daily_job():
    url = os.getenv("POSTGRES_URL")
    conn = await asyncpg.connect(url)
    print("✅ Connected to PostgreSQL")

    try:
        # ── Step 1: Read today's search_logs ─────────────────
        rows = await conn.fetch("""
            SELECT norm_query, result_count, created_at
            FROM search_logs
            WHERE created_at::date = CURRENT_DATE
        """)

        if not rows:
            print("⚠️ No search logs found for today, job done.")
            return

        # asyncpg rows → pandas DataFrame
        df = pd.DataFrame([dict(r) for r in rows])
        print(f"📊 Today's total rows: {len(df)}")

        # ── Step 2: Stats calculation ─────────────────────
        total_searches = len(df)
        unique_queries = df["norm_query"].nunique()

        # Top 5 queries
        top_queries = (
            df["norm_query"]
            .value_counts()
            .head(5)
            .reset_index()
            .rename(columns={"norm_query": "query", "count": "count"})
            .to_dict(orient="records")
        )

        # ── Step 3: Count today's clicks ─────────────────
        click_row = await conn.fetchrow("""
            SELECT COUNT(*) as total
            FROM click_logs
            WHERE created_at::date = CURRENT_DATE
        """)
        total_clicks = click_row["total"]

        # ── Step 4: Upsert into daily_summary ─────────────        
        await conn.execute("""
            INSERT INTO daily_summary
                (summary_date, total_searches, unique_queries,
                 total_clicks, top_queries)
            VALUES ($1, $2, $3, $4, $5)
            ON CONFLICT (summary_date)
            DO UPDATE SET
                total_searches = EXCLUDED.total_searches,
                unique_queries = EXCLUDED.unique_queries,
                total_clicks   = EXCLUDED.total_clicks,
                top_queries    = EXCLUDED.top_queries
        """,
            date.today(),
            total_searches,
            unique_queries,
            total_clicks,
            json.dumps(top_queries)
        )
        

        print(f"✅ daily_summary updated!")
        print(f"   📅 Date: {date.today()}")
        print(f"   🔍 Total searches: {total_searches}")
        print(f"   💡 Unique queries: {unique_queries}")
        print(f"   🖱️  Total clicks: {total_clicks}")
        print(f"   🏆 Top queries:")
        for q in top_queries:
            print(f"      → '{q['query']}' — {q['count']} times")

    finally:
        await conn.close()
        print("🔌 Disconnected")


asyncio.run(run_daily_job())