import asyncio
import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
from app.ml.fetch_data import fetch_search_logs


def detect_spikes(df):
    df = df.copy()
    df["hour"] = df["created_at"].dt.floor("h")

    hourly = (
        df.groupby(["norm_query", "hour"])
        .size()
        .reset_index(name="count")
    )

    results = []

    for query, group in hourly.groupby("norm_query"):
        group = group.sort_values("hour").reset_index(drop=True)
        counts = group["count"].values

        current_count = int(counts[-1])
        baseline_mean = float(round(counts.mean(), 4))
        std_dev = float(counts.std())

        if std_dev > 0:
            z_score = round((counts[-1] - baseline_mean) / std_dev, 4)
        else:
            z_score = None

        if len(counts) >= 2:
            prev_count = int(counts[-2])
            velocity = round(
                (counts[-1] - prev_count) / (prev_count + 1e-9) * 100, 2
            )
        else:
            velocity = 0.0

        if len(counts) < 3:
            if len(counts) >= 2:
                pct_change = (counts[-1] - counts[-2]) / (counts[-2] + 1e-9) * 100
                is_spike = pct_change > 50
                anomaly_score = None
            else:
                is_spike = False
                anomaly_score = None

            results.append({
                "query": query,
                "total_searches": int(counts.sum()),
                "current_count": current_count,
                "baseline_mean": baseline_mean,
                "z_score": z_score,
                "velocity": velocity,
                "is_spike": bool(is_spike),
                "anomaly_score": anomaly_score,
                "method": "percentage_change"
            })
            continue

        X = counts.reshape(-1, 1)
        clf = IsolationForest(contamination="auto", random_state=42)
        clf.fit(X)
        scores = clf.decision_function(X)
        preds = clf.predict(X)

        latest_pred = preds[-1]
        latest_score = float(scores[-1])
        is_spike = bool(latest_pred == -1)

        results.append({
            "query": query,
            "total_searches": int(counts.sum()),
            "current_count": current_count,
            "baseline_mean": baseline_mean,
            "z_score": z_score,
            "velocity": velocity,
            "is_spike": is_spike,
            "anomaly_score": round(latest_score, 4),
            "method": "isolation_forest"
        })

    result_df = pd.DataFrame(results).sort_values("total_searches", ascending=False)
    print(f"\nTotal queries analyzed: {len(result_df)}")
    print(f"Spikes detected: {result_df['is_spike'].sum()}")
    print("\nTop results:")
    print(result_df.head(10).to_string(index=False))
    return result_df


async def main():
    df = await fetch_search_logs()
    detect_spikes(df)


if __name__ == "__main__":
    asyncio.run(main())