from fastapi import APIRouter, HTTPException, Query
from app.db.mongo_client import get_phone_specs, format_phone_specs_for_frontend, get_budget_phones
from app.services.cache import get_cached
from app.db.postgresql import get_trending

router = APIRouter()

NON_PHONE_KEYWORDS = [
    "freezer", "refrigerator", "fridge", "tv", "television",
    "ac", "air conditioner", "washing", "microwave", "oven",
    "laptop", "tablet", "watch", "earphone", "headphone",
    "speaker", "camera", "printer", "router", "modem",
    "side by side", "chest", "deep freezer"
]


def is_phone(result: dict) -> bool:
    title = (result.get("product_title") or "").lower()
    slug = (result.get("base_model_slug") or "").lower()
    return not any(kw in title or kw in slug for kw in NON_PHONE_KEYWORDS)


def get_all_prices_from_cache(cached_results: list, filter_slug: str = None) -> list:
    """Redis cache থেকে সব retailer এর prices বের করো"""
    if not cached_results:
        return []

    seen = {}
    for r in cached_results:
        retailer = r.get("retailer_name")
        slug = r.get("base_model_slug", "")
        price = r.get("price_bdt", 0)
        availability = r.get("availability", "unknown")

        if not retailer or price <= 0:
            continue

        # exact slug match filter
        if filter_slug and slug != filter_slug:
            continue

        key = f"{retailer}:{slug}"
        if key not in seen:
            seen[key] = {
                "retailer": retailer,
                "price": price,
                "availability": availability,
                "productUrl": r.get("product_url"),
                "productTitle": r.get("product_title"),
            }

    prices = sorted(seen.values(), key=lambda x: x["price"])
    return prices


async def fetch_prices_with_fallback(slug: str, phone: dict) -> list:
    """Multiple strategies দিয়ে Redis থেকে prices খোঁজো"""

    # Strategy 1: exact slug (e.g. "iphone-15")
    cached = await get_cached(slug)
    prices = get_all_prices_from_cache(cached, filter_slug=slug) if cached else []
    if prices:
        return prices

    # Strategy 2: slug → space separated (e.g. "iphone 15")
    slug_query = slug.replace("-", " ")
    cached = await get_cached(slug_query)
    prices = get_all_prices_from_cache(cached, filter_slug=slug) if cached else []
    if prices:
        return prices

    # Strategy 3: model only (e.g. "iPhone 15")
    model = phone.get("model", "")
    if model:
        cached = await get_cached(model)
        prices = get_all_prices_from_cache(cached, filter_slug=slug) if cached else []
        if prices:
            return prices

    # Strategy 4: brand + model (e.g. "Apple iPhone 15")
    brand = phone.get("brand", "")
    if brand and model:
        cached = await get_cached(f"{brand} {model}")
        prices = get_all_prices_from_cache(cached, filter_slug=slug) if cached else []
        if prices:
            return prices

    return []


@router.get("/phones/popular")
async def get_popular():
    """PostgreSQL trending queries থেকে popular phones বের করো"""
    rows = await get_trending(limit=20)

    seen_slugs = set()
    result = []

    for row in rows:
        if len(result) >= 10:
            break

        query = row["query"]
        cached_results = await get_cached(query)

        if not cached_results:
            continue

        valid = [
            r for r in cached_results
            if r.get("price_bdt", 0) > 0
            and r.get("availability") == "in_stock"
            and r.get("base_model_slug")
            and is_phone(r)
        ]

        if not valid:
            continue

        best = max(valid, key=lambda x: x.get("match_score", 0))
        slug = best.get("base_model_slug")

        if slug in seen_slugs:
            continue
        seen_slugs.add(slug)

        result.append({
            "query": query,
            "searchCount": row["count"],
            "name": best.get("product_title"),
            "slug": slug,
            "price": best.get("price_bdt"),
            "retailer": best.get("retailer_name"),
            "productUrl": f"/product/{slug}",
        })

    return result


@router.get("/phones/budget")
async def get_budget_phones_endpoint(
    max: int = Query(..., gt=0, description="Maximum price in BDT"),
    limit: int = Query(20, gt=0, le=100)
):
    """MongoDB থেকে launch_price_bdt <= max এমন phones বের করো"""
    phones = await get_budget_phones(max_price=max, limit=limit)
    return {"max_price": max, "count": len(phones), "phones": phones}


@router.get("/phones/{slug}")
async def get_phone(slug: str):
    """MongoDB থেকে specs + Redis থেকে সব retailer prices"""

    phone = await get_phone_specs(slug)
    if not phone:
        raise HTTPException(status_code=404, detail=f"Phone '{slug}' not found")

    specs = format_phone_specs_for_frontend(phone)
    prices = await fetch_prices_with_fallback(slug, phone)

    return {
        "slug": slug,
        "name": f"{phone.get('brand', '')} {phone.get('model', '')}".strip(),
        "brand": phone.get("brand"),
        "image": phone.get("image_url"),
        "launchPrice": phone.get("launch_price_bdt"),
        "releaseYear": phone.get("release_year"),
        "specs": specs,
        "prices": prices,
        "lowestPrice": prices[0] if prices else None,
    }