# ML Pipeline — TechPrice BD

This directory contains the ML pipeline for the TechPrice BD admin dashboard.
All scripts are designed to run hourly via cron (handled by P6/DevOps).

## Architecture Overview

search_logs (PostgreSQL)
        |
        v
fetch_data.py          — pulls last 168 hours of search logs
        |
        +---> query_clustering.py     — groups similar queries
        |
        +---> spike_detection.py      — detects abnormal search surges
        |
        +---> regret_detection.py     — finds users who refined their search
        |
        +---> dead_query_detection.py — finds queries with no results
        |
        v
post_trending.py       — merges all outputs, posts to backend API
        |
        v
/api/v1/admin/trending-ml  (FastAPI in-memory store)
        |
        v
Admin Dashboard (Next.js)

## Scripts

### fetch_data.py
Connects to PostgreSQL via asyncpg and pulls the last 168 hours of
search_logs. Filters out null or empty norm_query values.

**Output:** pandas DataFrame with columns — `id`, `norm_query`, `result_count`, `created_at`

---

### query_clustering.py
Groups similar search queries together using unsupervised ML.

- **Algorithm:** DBSCAN (Density-Based Spatial Clustering)
- **Vectorization:** TF-IDF with character n-grams (`analyzer=char_wb`, `ngram_range=(2,3)`)
- **Distance metric:** Cosine distance (computed via sklearn `cosine_distances` — sparse matrix safe)
- **Epsilon (eps):** Automatically determined using KneeLocator elbow method
- **min_samples:** 1 (every point belongs to a cluster, no noise)

**Why DBSCAN over KMeans:**
- Does not require specifying the number of clusters in advance
- Handles arbitrary cluster shapes
- Works well with character-level similarity

**Output per cluster:**
- `cluster_id`
- `representative_query` (highest result_count in cluster)
- `result_count`
- `size` (number of queries in cluster)

---

### spike_detection.py
Detects abnormal surges in search volume for individual queries.

**Primary algorithm:** Isolation Forest (unsupervised anomaly detection)
- Trains on hourly search counts per query
- Marks the latest hour as anomalous if predicted as outlier (`-1`)
- `contamination=auto` lets sklearn decide the threshold

**Fallback** (when hourly data points < 3): Percentage change
- If last hour count increased more than 50% vs previous hour — spike

**Additional metric: Velocity**
- Measures growth rate between last two hours
- `velocity = (current - previous) / (previous + epsilon) * 100`

**Additional metric: Z-score**
- `z_score = (current_count - baseline_mean) / std_dev`
- `null` if `std_dev == 0` (not enough variation yet)

**Why Isolation Forest over Z-score only:**
- Z-score assumes normal distribution — search data is rarely normal
- Isolation Forest is distribution-free and handles small datasets better

---

### regret_detection.py
Identifies users who searched, got results, but immediately searched again
with a similar query — indicating dissatisfaction.

**Logic:**
- Looks at consecutive queries sorted by `created_at`
- If two queries occur within 300 seconds (5 minutes)
- And the first query had results (`result_count > 0`)
- And RapidFuzz `token_set_ratio` similarity >= 60
- Then the second query is a regret

> **Note:** Originally designed to use `ip_hash` for per-user tracking.
> Simplified to time-based detection to avoid privacy concerns with raw IP grouping.

**Output fields:**
- `original_query`
- `followup_query`
- `time_diff_seconds`
- `similarity_score`
- `original_result_count`

---

### dead_query_detection.py
Finds queries that are searched repeatedly but consistently return few or no results.

**Logic:**
- Minimum 3 occurrences (`MIN_OCCURRENCES = 3`)
- Average `result_count` <= 2 (`DEAD_RESULT_THRESHOLD = 2`)

**Severity:**
- `Critical`: `avg_result_count == 0`
- `Warning`: `avg_result_count > 0` but <= threshold

**Use case:** Tells P3 (Scraping) which product categories or phone models
the scrapers are failing to find. Actionable signal for scraper improvement.

---

### post_trending.py
Merges outputs from all ML scripts and posts to the backend API.

**Quality Score:**

quality_score = (result_count * 0.5) + (cluster_size * 0.3) - (20 if is_spike else 0)

- `High`: score >= 15
- `Medium`: score >= 5
- `Low`: score < 5

**Intent Classification (rule-based):**
- `Price Check`: query contains `price`, `dam`, `cost`, `rate`
- `Comparison`: query contains `vs`, `versus`, `compare`, `better`
- `Research`: query contains `review`, `specs`, `feature`, `camera`
- `Discovery`: everything else

**Sanitization:**
- `NaN` and `Inf` values converted to `None` before JSON serialization

Payload is posted as a list of objects to `POST /api/v1/admin/trending-ml`
with `X-Admin-Key` header.


## Running the Pipeline
bash
cd backend/app/ml
python post_trending.py


**Expected output:**

Fetched N rows from search_logs
Auto eps: X.XXXX
Total clusters: N
Spikes detected: N
Search Regrets detected: N
Dead queries detected: N
Posting N trending queries...
Status: 200


## Dependencies

Listed in `backend/requirements.txt`:

pandas
scikit-learn
asyncpg
python-dotenv
requests
kneed
rapidfuzz
```



## Environment Variables

Required in `backend/app/ml/.env`:

```env
POSTGRES_URL=postgresql://user:pass@host:5432/dbname
ADMIN_SECRET_KEY=your_admin_key
TRENDING_ML_URL=http://host:8000/api/v1/admin/trending-ml


## Troubleshooting

| Error | Fix |
|-------|-----|
| `ModuleNotFoundError: rapidfuzz` | Run `pip install rapidfuzz` in your active virtual environment |
| `ModuleNotFoundError: kneed` | Run `pip install kneed` |
| `POSTGRES_URL not set` | Ensure `.env` exists in `backend/app/ml/` |
| `401 Unauthorized` on POST | Check `ADMIN_SECRET_KEY` matches the value in your FastAPI config |
| `Connection refused` on POST | Ensure FastAPI server is running and `TRENDING_ML_URL` is correct |


## Scheduled Execution

`ML-06`: Hourly cron job is handled by P6 (DevOps) via Docker.
Scripts only need to be present and runnable — no scheduling logic in Python.