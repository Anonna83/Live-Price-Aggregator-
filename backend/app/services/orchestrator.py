import asyncio
from app.models.schemas import ProductResult
from app.services.fuzzy_matcher import filter_results
from datetime import datetime, timezone

from app.scrapers.startech import search_startech
from app.scrapers.dazzle import search_dazzle
from app.scrapers.pickaboo import search_pickaboo
from app.scrapers.gadgetandgear import search_gadgetgear
from app.scrapers.applegadgets import search_applegadgets
from app.scrapers.sumashtech import search_sumash
from app.scrapers.techland import search_techland
from app.scrapers.rio import search_rio
from app.scrapers.rmti import search_rmti
from app.scrapers.sourceofproduct import search_sourceofproduct

SCRAPER_FUNCTIONS = [
    search_startech,
    search_dazzle,
    search_pickaboo,
    search_gadgetgear,
    search_applegadgets,
    search_sumash,
    search_rmti,
    search_rio,      
    search_techland,
    search_sourceofproduct
]

def _to_product_result(raw: dict) -> ProductResult:
    return ProductResult(
        retailer_name=raw.get("retailer", ""),
        retailer_logo="",
        product_title=raw.get("name", ""),
        price_bdt=raw.get("price", 0),
        availability="in_stock" if raw.get("in_stock") else "out_of_stock",
        product_url=raw.get("url", ""),
        match_score=0.0,
        scraped_at=datetime.now(timezone.utc)
    )

async def _safe_run(fn, query: str) -> list:
    try:
        results = await fn(query)
        return [_to_product_result(r) for r in results]
    except Exception as e:
        print(f"[Scraper] {fn.__name__} failed: {e}")
        return []

async def run_all_scrapers(query: str) -> list[ProductResult]:
    tasks = [_safe_run(fn, query) for fn in SCRAPER_FUNCTIONS]
    results = await asyncio.gather(*tasks)

    all_results = []
    for r in results:
        all_results.extend(r)

    # price_bdt = 0 এমন products filter করা হচ্ছে
    all_results = [r for r in all_results if r.price_bdt > 0]

    return filter_results(query, all_results)