import asyncio
import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.cluster import DBSCAN
from sklearn.preprocessing import normalize
from sklearn.metrics.pairwise import cosine_distances
from kneed import KneeLocator
from app.ml.fetch_data import fetch_search_logs


def cluster_queries(df):
    queries = df["norm_query"].tolist()

    vectorizer = TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 3))
    tfidf_matrix = vectorizer.fit_transform(queries)
    tfidf_normalized = normalize(tfidf_matrix)

    distance_matrix = cosine_distances(tfidf_normalized)
    distance_matrix = np.clip(distance_matrix, 0, 1)

    flat_distances_sorted = np.sort(distance_matrix.flatten())

    try:
        kneedle = KneeLocator(
            range(len(flat_distances_sorted)),
            flat_distances_sorted,
            curve="concave",
            direction="increasing"
        )
        eps = flat_distances_sorted[kneedle.knee] if kneedle.knee else 0.3
    except Exception:
        eps = 0.3

    print(f"Auto eps: {eps:.4f}")

    db = DBSCAN(eps=eps, min_samples=1, metric="precomputed")
    labels = db.fit_predict(distance_matrix)

    df = df.copy()
    df["cluster"] = labels

    noise_df = df[df["cluster"] == -1]
    print(f"Noise points: {len(noise_df)}")

    clustered_df = df[df["cluster"] != -1]

    representatives = []
    for cluster_id, group in clustered_df.groupby("cluster"):
        rep = group.loc[group["result_count"].idxmax()]
        representatives.append({
            "cluster_id": int(cluster_id),
            "representative_query": rep["norm_query"],
            "result_count": int(rep["result_count"]),
            "size": len(group)
        })

    rep_df = pd.DataFrame(representatives).sort_values("size", ascending=False)
    print(f"\nTotal clusters: {len(rep_df)}")
    print(rep_df.head(10))
    return rep_df


async def main():
    df = await fetch_search_logs()
    cluster_queries(df)


if __name__ == "__main__":
    asyncio.run(main())