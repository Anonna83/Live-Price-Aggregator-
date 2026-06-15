import asyncio
import requests
import math
import os
from dotenv import load_dotenv
from fetch_data import fetch_search_logs
from query_clustering import cluster_queries
from spike_detection import detect_spikes
from regret_detection import detect_regrets
from dead_query_detection import detect_dead_queries

load_dotenv()

TRENDING_ML_URL = os.getenv("TRENDING_ML_URL")
ADMIN_SECRET_KEY = os.getenv("ADMIN_SECRET_KEY")


def sanitize(value):
    if value is None:
        return None
    if isinstance(value, float) and (math.isnan(value) or math.isinf(value)):
        return None
    return value


def compute_quality_score(result_count, cluster_size, is_spike):
    raw = (result_count * 0.5) + (cluster_size * 0.3) - (20 if is_spike else 0)
    score = round(max(0, raw), 2)
    if score >= 15:
        label = "High"
    elif score >= 5:
        label = "Medium"
    else:
        label = "Low"
    return score, label


def classify_intent(query):
    q = query.lower()
    if any(w in q for w in ["price", "dam", "koto", "cost", "rate"]):
        return "Price Check"
    elif any(w in q for w in ["vs", "versus", "compare", "difference", "better"]):
        return "Comparison"
    elif any(w in q for w in ["review", "specs", "specification", "feature", "camera"]):
        return "Research"
    else:
        return "Discovery"


def build_payload(cluster_df, spike_df, regret_df, dead_df):
    regret_queries = set()
    if not regret_df.empty:
        regret_queries = set(regret_df["original_query"].tolist())

    dead_queries = set()
    dead_severity = {}
    if not dead_df.empty:
        dead_queries = set(dead_df["norm_query"].tolist())
        dead_severity = dict(zip(dead_df["norm_query"], dead_df["severity"]))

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
            velocity = float(spike_match.iloc[0]["velocity"])
        else:
            is_spike = False
            anomaly_score = None
            current_count = 0
            baseline_mean = 0.0
            z_score = None
            velocity = 0.0

        result_count = int(row["result_count"])
        cluster_size = int(row["size"])

        quality_score, quality_label = compute_quality_score(
            result_count, cluster_size, is_spike
        )

        intent = classify_intent(query)
        is_regret = query in regret_queries
        is_dead = query in dead_queries
        dead_severity_label = dead_severity.get(query, None)

        trending.append({
            "query": query,
            "cluster_id": int(row["cluster_id"]),
            "cluster_size": cluster_size,
            "result_count": result_count,
            "current_count": current_count,
            "baseline_mean": baseline_mean,
            "z_score": z_score,
            "velocity": velocity,
            "is_spike": is_spike,
            "anomaly_score": anomaly_score,
            "quality_score": quality_score,
            "quality_label": quality_label,
            "intent": intent,
            "is_regret": is_regret,
            "is_dead": is_dead,
            "dead_severity": dead_severity_label,
        })

    return trending


async def main():
    df = await fetch_search_logs()

    cluster_df = cluster_queries(df)
    spike_df = detect_spikes(df)
    regret_df = detect_regrets(df)
    dead_df = detect_dead_queries(df)

    payload = build_payload(cluster_df, spike_df, regret_df, dead_df)

    print(f"\nPosting {len(payload)} trending queries...")
    for item in payload[:5]:
        print(
            f"  {item['query']}: intent={item['intent']} | "
            f"quality={item['quality_label']} | "
            f"velocity={item['velocity']}% | "
            f"regret={item['is_regret']} | "
            f"dead={item['is_dead']}"
        )

    response = requests.post(
        TRENDING_ML_URL,
        json=payload,
        headers={"X-Admin-Key": ADMIN_SECRET_KEY}
    )

    print(f"Status: {response.status_code}")
    print(f"Response: {response.text}")


if __name__ == "__main__":
    asyncio.run(main())