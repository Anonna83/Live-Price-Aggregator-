import time
from rapidfuzz import fuzz, process
from app.db.mongo_client import get_brands, get_model_series_names

FUZZY_MATCH_THRESHOLD = 70
NAME_CACHE_TTL_SECONDS = 300
MIN_PREFIX_LENGTH = 3

KNOWN_TYPO_MAP = {
    "redme": "Redmi",
    "smasung": "Samsung",
    "samsng": "Samsung",
    "glaxy": "Galaxy",
    "xiomi": "Xiaomi",
    "ophone": "iPhone",
    "onep": "OnePlus",
}

_brand_cache: list[str] = []
_brand_cache_updated_at: float = 0.0

_series_cache: list[str] = []
_series_cache_updated_at: float = 0.0


async def _get_cached_brand_names() -> list:
    global _brand_cache, _brand_cache_updated_at
    now = time.monotonic()
    if _brand_cache and (now - _brand_cache_updated_at) < NAME_CACHE_TTL_SECONDS:
        return _brand_cache
    brands_data = await get_brands()
    if not brands_data:
        return _brand_cache
    _brand_cache = [b["brand"] for b in brands_data]
    _brand_cache_updated_at = now
    return _brand_cache


async def _get_cached_series_names() -> list:
    global _series_cache, _series_cache_updated_at
    now = time.monotonic()
    if _series_cache and (now - _series_cache_updated_at) < NAME_CACHE_TTL_SECONDS:
        return _series_cache
    series_data = await get_model_series_names()
    if not series_data:
        return _series_cache
    _series_cache = [s["series"] for s in series_data]
    _series_cache_updated_at = now
    return _series_cache


def _match_token(token: str, candidates: list) -> str | None:
    token_lower = token.lower()

    mapped = KNOWN_TYPO_MAP.get(token_lower)
    if mapped:
        return mapped

    if len(token_lower) >= MIN_PREFIX_LENGTH:
        for candidate in candidates:
            if candidate.lower().startswith(token_lower):
                return candidate

    best_match = process.extractOne(token, candidates, scorer=fuzz.ratio)
    if (
        best_match
        and best_match[1] >= FUZZY_MATCH_THRESHOLD
        and best_match[0].lower() != token_lower
    ):
        return best_match[0]

    return None


async def correct_query(q: str) -> str | None:
    q = (q or "").strip()
    if not q:
        return None

    brand_names = await _get_cached_brand_names()
    series_names = await _get_cached_series_names()
    candidates = brand_names + series_names

    if not candidates:
        return None

    tokens = q.split()
    corrected_tokens = []
    changed = False

    for token in tokens:
        if token.isdigit():
            corrected_tokens.append(token)
            continue

        match = _match_token(token, candidates)
        if match and match.lower() != token.lower():
            corrected_tokens.append(match)
            changed = True
        else:
            corrected_tokens.append(token)

    if not changed:
        return None

    return " ".join(corrected_tokens)