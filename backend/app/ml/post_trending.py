import asyncio
import requests
import math
import os
from dotenv import load_dotenv
from fetch_data import fetch_search_logs
from query_clustering import cluster_queries
from spike_detection import detect_spikes

load_dotenv()

TRENDING_ML_URL = os.getenv("TRENDING_ML_URL")
ADMIN_SECRET_KEY = os.getenv("ADMIN_SECRET_KEY")


def sanitize(value):
    if value is None:
        return None
    if isinstance(value, float) and (math.isnan(value) or math.isinf(value)):
        return None
    return value


def build_payload(cluster_df, spike_df):
    trending = []

    for _, row in cluster_df.iterrows():
        query = row["representative_query"]

        spike_match = spike_df[spike_df["query"] == query]
        if not spike_match.empty:
            is_spike = bool(spike_match.iloc[0]["is_spike"])
            anomaly_score = sanitize(spike_match.iloc[0]["anomaly_score"])
            current_count = int(spike_match.iloc[0]["current_count"])
            baseline_mean = float(spike_match.iloc[0]["baseline_mean"])
            z_score = sanitize(spike_match.iloc[0]["z_score"])
        else:
            is_spike = False
            anomaly_score = None
            current_count = 0
            baseline_mean = 0.0
            z_score = None

        trending.append({
            "query": query,
            "cluster_id": int(row["cluster_id"]),
            "cluster_size": int(row["size"]),
            "result_count": int(row["result_count"]),
            "current_count": current_count,
            "baseline_mean": baseline_mean,
            "z_score": z_score,
            "is_spike": is_spike,
            "anomaly_score": anomaly_score
        })

    return trending


async def main():
    df = await fetch_search_logs()

    cluster_df = cluster_queries(df)
    spike_df = detect_spikes(df)

    payload = build_payload(cluster_df, spike_df)

    print(f"\nPosting {len(payload)} trending queries to endpoint...")

    response = requests.post(
        TRENDING_ML_URL,
        json=payload,
        headers={"X-Admin-Key": ADMIN_SECRET_KEY}
    )

    print(f"Status: {response.status_code}")
    print(f"Response: {response.text}")


if __name__ == "__main__":
    asyncio.run(main())