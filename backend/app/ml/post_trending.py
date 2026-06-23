import asyncio
import argparse
import requests
import math
import os
import json
from datetime import datetime, timedelta
from dotenv import load_dotenv
from app.ml.fetch_data import fetch_search_logs
from app.ml.query_clustering import cluster_queries
from app.ml.spike_detection import detect_spikes
from app.ml.regret_detection import detect_regrets
from app.ml.dead_query_detection import detect_dead_queries

load_dotenv()

TRENDING_ML_URL = os.getenv("TRENDING_ML_URL")
ADMIN_SECRET_KEY = os.getenv("ADMIN_SECRET_KEY")
SNAPSHOT_DIR = os.path.join(os.path.dirname(__file__), "snapshots")


def get_bd_time():
    """Bangladesh local time (UTC+6) return kore."""
    return datetime.utcnow() + timedelta(hours=6)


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


def save_daily_snapshot(payload):
    os.makedirs(SNAPSHOT_DIR, exist_ok=True)
    bd_time = get_bd_time()
    today = bd_time.strftime("%Y-%m-%d")
    snapshot_path = os.path.join(SNAPSHOT_DIR, f"ml_snapshot_{today}.json")

    snapshot = {
        "date": today,
        "generated_at": bd_time.isoformat(),
        "total_clusters": len(payload),
        "spike_count": sum(1 for p in payload if p["is_spike"]),
        "dead_count": sum(1 for p in payload if p["is_dead"]),
        "regret_count": sum(1 for p in payload if p["is_regret"]),
        "top_queries": payload[:10],
        "intent_distribution": {},
    }

    for item in payload:
        intent = item["intent"]
        snapshot["intent_distribution"][intent] = (
            snapshot["intent_distribution"].get(intent, 0) + item["cluster_size"]
        )

    with open(snapshot_path, "w") as f:
        json.dump(snapshot, f, indent=2)

    print(f"Daily snapshot saved: {snapshot_path}")
    return snapshot_path


def save_weekly_snapshot(payload):
    os.makedirs(SNAPSHOT_DIR, exist_ok=True)
    bd_time = get_bd_time()
    today = bd_time.strftime("%Y-%m-%d")
    snapshot_path = os.path.join(SNAPSHOT_DIR, f"weekly_{today}.json")

    intent_distribution = {}
    for item in payload:
        intent = item["intent"]
        intent_distribution[intent] = (
            intent_distribution.get(intent, 0) + item["cluster_size"]
        )

    snapshot = {
        "date": today,
        "generated_at": bd_time.isoformat(),
        "total_clusters": len(payload),
        "spike_count": sum(1 for p in payload if p["is_spike"]),
        "dead_count": sum(1 for p in payload if p["is_dead"]),
        "regret_count": sum(1 for p in payload if p["is_regret"]),
        "intent_distribution": intent_distribution,
        "top_queries": payload[:10],
    }

    with open(snapshot_path, "w") as f:
        json.dump(snapshot, f, indent=2)

    print(f"Weekly snapshot saved: {snapshot_path}")
    return snapshot_path, snapshot


def post_weekly_snapshot(payload):
    snapshot_path, snapshot = save_weekly_snapshot(payload)

    weekly_url = os.getenv("TRENDING_ML_URL", "").replace(
        "trending-ml", "weekly-snapshot"
    )

    response = requests.post(
        weekly_url,
        json=snapshot,
        headers={"X-Admin-Key": ADMIN_SECRET_KEY}
    )
    print(f"Weekly snapshot POST status: {response.status_code}")
    return snapshot


async def run_daily():
    print("=== Daily ML Pipeline ===")
    daily_df = await fetch_search_logs(mode="daily")

    if daily_df.empty:
        print("No daily data found. Skipping daily pipeline.")
        return

    cluster_df = cluster_queries(daily_df)
    spike_df = detect_spikes(daily_df)
    regret_df = detect_regrets(daily_df)
    dead_df = detect_dead_queries(daily_df)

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
    print(f"Daily POST status: {response.status_code}")
    print(f"Daily POST response: {response.text}")

    save_daily_snapshot(payload)


async def run_weekly():
    print("=== Weekly ML Pipeline ===")

    bd_time = get_bd_time()
    today = bd_time.strftime("%Y-%m-%d")
    existing_snapshot_path = os.path.join(SNAPSHOT_DIR, f"weekly_{today}.json")

    if os.path.exists(existing_snapshot_path):
        print(
            f"Weekly snapshot for {today} already exists "
            f"({existing_snapshot_path}). Skipping weekly pipeline run."
        )
        return

    weekly_df = await fetch_search_logs(mode="weekly")

    if weekly_df.empty:
        print("No weekly data found. Skipping weekly snapshot.")
        return

    weekly_cluster_df = cluster_queries(weekly_df)
    weekly_spike_df = detect_spikes(weekly_df)
    weekly_regret_df = detect_regrets(weekly_df)
    weekly_dead_df = detect_dead_queries(weekly_df)

    weekly_payload = build_payload(
        weekly_cluster_df, weekly_spike_df, weekly_regret_df, weekly_dead_df
    )

    post_weekly_snapshot(weekly_payload)


async def main(mode="both"):
    if mode in ("daily", "both"):
        await run_daily()

    if mode in ("weekly", "both"):
        await run_weekly()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="TechPrice BD ML Pipeline")
    parser.add_argument(
        "--mode",
        choices=["daily", "weekly", "both"],
        default="both",
        help="Run mode: daily, weekly, or both (default: both)"
    )
    args = parser.parse_args()
    asyncio.run(main(args.mode))