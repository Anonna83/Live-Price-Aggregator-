import asyncio
import json
import pandas as pd
from app.ml.fetch_data import fetch_search_logs

TOP_N_QUERIES = 5


def aggregate_time_series(df):
    df = df.copy()
    df["hour"] = df["created_at"].dt.floor("h")

    total_per_query = (
        df.groupby("norm_query")
        .size()
        .reset_index(name="total")
        .sort_values("total", ascending=False)
    )

    top_queries = total_per_query.head(TOP_N_QUERIES)["norm_query"].tolist()
    print(f"Top {TOP_N_QUERIES} queries: {top_queries}")

    df_top = df[df["norm_query"].isin(top_queries)]

    hourly = (
        df_top.groupby(["norm_query", "hour"])
        .size()
        .reset_index(name="count")
    )

    all_hours = pd.date_range(
        start=hourly["hour"].min(),
        end=hourly["hour"].max(),
        freq="h"
    )

    recharts_data = []
    for hour in all_hours:
        entry = {"hour": hour.strftime("%Y-%m-%d %H:%M")}
        for query in top_queries:
            match = hourly[
                (hourly["norm_query"] == query) &
                (hourly["hour"] == hour)
            ]
            entry[query] = int(match["count"].values[0]) if len(match) > 0 else 0
        recharts_data.append(entry)

    output_path = "time_series_output.json"
    with open(output_path, "w") as f:
        json.dump(recharts_data, f, indent=2)

    print(f"\nRanked summary:")
    print(total_per_query.head(TOP_N_QUERIES).to_string(index=False))
    print(f"\nTime series saved to {output_path}")
    print(f"Total hours in series: {len(recharts_data)}")

    return recharts_data


async def main():
    df = await fetch_search_logs()
    aggregate_time_series(df)


if __name__ == "__main__":
    asyncio.run(main())