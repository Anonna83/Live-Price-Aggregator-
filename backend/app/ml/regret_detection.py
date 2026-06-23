import pandas as pd
import asyncio
from rapidfuzz import fuzz
from app.ml.fetch_data import fetch_search_logs


def detect_regrets(df):
    df = df.copy()
    df = df.sort_values("created_at").reset_index(drop=True)

    regrets = []

    for i in range(len(df) - 1):
        current = df.iloc[i]
        next_q = df.iloc[i + 1]

        time_diff = (next_q["created_at"] - current["created_at"]).total_seconds()
        if time_diff > 300:
            continue

        if current["result_count"] == 0:
            continue

        similarity = fuzz.token_set_ratio(
            current["norm_query"], next_q["norm_query"]
        )

        if similarity >= 60:
            regrets.append({
                "original_query": current["norm_query"],
                "followup_query": next_q["norm_query"],
                "time_diff_seconds": round(time_diff, 1),
                "similarity_score": similarity,
                "original_result_count": int(current["result_count"]),
            })

    regret_df = pd.DataFrame(regrets)

    if regret_df.empty:
        print("No search regrets detected.")
        return regret_df

    regret_df = regret_df.sort_values("similarity_score", ascending=False)
    print(f"\nSearch Regrets detected: {len(regret_df)}")
    print(regret_df.head(10).to_string(index=False))
    return regret_df


async def main():
    df = await fetch_search_logs()
    detect_regrets(df)


if __name__ == "__main__":
    asyncio.run(main())