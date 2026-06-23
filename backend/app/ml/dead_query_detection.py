import pandas as pd
import asyncio
from app.ml.fetch_data import fetch_search_logs

DEAD_RESULT_THRESHOLD = 2
MIN_OCCURRENCES = 3


def detect_dead_queries(df):
    df = df.copy()

    query_stats = (
        df.groupby("norm_query")
        .agg(
            total_searches=("norm_query", "count"),
            avg_result_count=("result_count", "mean"),
            min_result_count=("result_count", "min"),
            max_result_count=("result_count", "max"),
        )
        .reset_index()
    )

    dead = query_stats[
        (query_stats["total_searches"] >= MIN_OCCURRENCES) &
        (query_stats["avg_result_count"] <= DEAD_RESULT_THRESHOLD)
    ].copy()

    dead["severity"] = dead["avg_result_count"].apply(
        lambda x: "Critical" if x == 0 else "Warning"
    )

    dead = dead.sort_values("total_searches", ascending=False)

    print(f"\nDead queries detected: {len(dead)}")
    if not dead.empty:
        print(dead.to_string(index=False))

    return dead


async def main():
    df = await fetch_search_logs()
    detect_dead_queries(df)


if __name__ == "__main__":
    asyncio.run(main())