from typing import Optional
from fastapi import APIRouter, HTTPException, Query
from app.db.mongo_client import (
    get_phone_specs,
    format_phone_specs_for_frontend,
    get_budget_phones,
    get_products_filtered,
    get_population_stats,
)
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
    cached = await get_cached(slug)
    prices = get_all_prices_from_cache(cached, filter_slug=slug) if cached else []
    if prices:
        return prices

    slug_query = slug.replace("-", " ")
    cached = await get_cached(slug_query)
    prices = get_all_prices_from_cache(cached, filter_slug=slug) if cached else []
    if prices:
        return prices

    model = phone.get("model", "")
    if model:
        cached = await get_cached(model)
        prices = get_all_prices_from_cache(cached, filter_slug=slug) if cached else []
        if prices:
            return prices

    brand = phone.get("brand", "")
    if brand and model:
        cached = await get_cached(f"{brand} {model}")
        prices = get_all_prices_from_cache(cached, filter_slug=slug) if cached else []
        if prices:
            return prices

    return []


@router.get("/phones/population-status")
async def population_status():
    return await get_population_stats()


@router.get("/phones/popular")
async def get_popular():
    """Trending queries থেকে popular phones — cache miss হলে MongoDB fallback"""
    rows = await get_trending(limit=20)

    seen_slugs = set()
    result = []

    for row in rows:
        if len(result) >= 12:
            break

        query = row["query"]
        cached_results = await get_cached(query)

        phone_doc = None
        image_url = None
        price = None
        retailer = None
        offers = []
        name = None
        slug = None

        if cached_results:
            # Cache hit — scraper data use করো
            valid = [
                r for r in cached_results
                if r.get("price_bdt", 0) > 0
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

            same_slug_offers = [r for r in valid if r.get("base_model_slug") == slug]
            seen_retailers: dict = {}
            for r in same_slug_offers:
                ret = r.get("retailer_name")
                if not ret:
                    continue
                p = r.get("price_bdt", 0)
                if ret not in seen_retailers or p < seen_retailers[ret]["price_bdt"]:
                    seen_retailers[ret] = {
                        "retailer_name": ret,
                        "price_bdt": p,
                        "product_url": r.get("product_url"),
                        "availability": r.get("availability"),
                    }
            offers = sorted(seen_retailers.values(), key=lambda x: x["price_bdt"])

            phone_doc = await get_phone_specs(slug)
            image_url = phone_doc.get("image_url") if phone_doc else None
            name = best.get("product_title")
            price = best.get("price_bdt")
            retailer = best.get("retailer_name")

        else:
            # Cache miss — MongoDB থেকে fallback
            # query দিয়ে MongoDB-তে phone খোঁজো
            from app.db.mongo_client import suggest_phones
            suggestions = await suggest_phones(query, limit=1)
            if not suggestions:
                continue

            top = suggestions[0]
            slug = top.get("slug")
            if not slug or slug in seen_slugs:
                continue
            seen_slugs.add(slug)

            phone_doc = await get_phone_specs(slug)
            if not phone_doc:
                continue

            image_url = phone_doc.get("image_url")
            name = f"{phone_doc.get('brand', '')} {phone_doc.get('model', '')}".strip()
            price = phone_doc.get("last_known_price") or phone_doc.get("launch_price_bdt")
            retailer = None
            offers = []

        result.append({
            "query": query,
            "searchCount": row["count"],
            "name": name,
            "slug": slug,
            "image": image_url,
            "price": price,
            "retailer": retailer,
            "offers": offers,
            "productUrl": f"/product/{slug}",
        })

    return result


@router.get("/products")
async def get_products(
    brand: Optional[str] = Query(None, description="Comma-separated brand names, e.g. ?brand=Xiaomi,Samsung"),
    min_price: Optional[int] = Query(None, ge=0),
    max_price: Optional[int] = Query(None, ge=0),
    limit: int = Query(20, gt=0, le=100),
    page: int = Query(1, gt=0),
):
    products = await get_products_filtered(
        brand=brand, min_price=min_price, max_price=max_price, limit=limit, page=page
    )
    return {"count": len(products), "products": products}


@router.get("/phones/budget")
async def get_budget_phones_endpoint(
    max: int = Query(..., gt=0, description="Maximum price in BDT"),
    limit: int = Query(20, gt=0, le=100)
):
    phones = await get_budget_phones(max_price=max, limit=limit)
    return {"max_price": max, "count": len(phones), "phones": phones}


@router.get("/phones/{slug}")
async def get_phone(slug: str):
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