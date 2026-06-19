import asyncio
import concurrent.futures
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
from app.scrapers.giznext import search_giznext
from app.scrapers.phonebd import search_phonebd
from app.scrapers.shopz import search_shopz

SCRAPER_FUNCTIONS = [
    search_startech,
    search_dazzle,
    search_pickaboo,
    search_gadgetgear,
    search_applegadgets,
    search_sumash,
    search_rmti,
    search_sourceofproduct,
    search_giznext,
    search_phonebd,
    search_rio,
    search_techland,
    search_shopz,
]

PLAYWRIGHT_SCRAPERS = {search_rio, search_techland}

_playwright_executor = concurrent.futures.ThreadPoolExecutor(max_workers=4)

SCRAPER_TIMEOUT_SECONDS = 9

SCRAPER_STATUS = {
    fn.__name__: {
        "enabled": True,
        "last_run": None,
        "last_status": None,
        "last_result_count": 0,
    }
    for fn in SCRAPER_FUNCTIONS
}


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


def _run_in_thread(fn, query: str) -> list:
    return asyncio.run(fn(query))


async def _safe_run(fn, query: str) -> list:
    name = fn.__name__
    try:
        if fn in PLAYWRIGHT_SCRAPERS:
            loop = asyncio.get_event_loop()
            results = await asyncio.wait_for(
                loop.run_in_executor(_playwright_executor, _run_in_thread, fn, query),
                timeout=SCRAPER_TIMEOUT_SECONDS
            )
        else:
            results = await asyncio.wait_for(fn(query), timeout=SCRAPER_TIMEOUT_SECONDS)

        product_results = [_to_product_result(r) for r in results]

        SCRAPER_STATUS[name]["last_run"] = datetime.now(timezone.utc).isoformat()
        SCRAPER_STATUS[name]["last_status"] = "success"
        SCRAPER_STATUS[name]["last_result_count"] = len(product_results)

        return product_results
    except asyncio.TimeoutError:
        print(f"[Scraper] {name} timed out after {SCRAPER_TIMEOUT_SECONDS}s")
        SCRAPER_STATUS[name]["last_run"] = datetime.now(timezone.utc).isoformat()
        SCRAPER_STATUS[name]["last_status"] = "timeout"
        SCRAPER_STATUS[name]["last_result_count"] = 0
        return []
    except Exception as e:
        print(f"[Scraper] {name} failed: {e}")
        SCRAPER_STATUS[name]["last_run"] = datetime.now(timezone.utc).isoformat()
        SCRAPER_STATUS[name]["last_status"] = "error"
        SCRAPER_STATUS[name]["last_result_count"] = 0
        return []


async def run_all_scrapers(query: str) -> list[ProductResult]:
    """পুরনো behavior — admin/trending-এর মতো জায়গায় full-batch result দরকার হলে এটা থাকছে।"""
    active_scrapers = [
        fn for fn in SCRAPER_FUNCTIONS if SCRAPER_STATUS[fn.__name__]["enabled"]
    ]

    tasks = [_safe_run(fn, query) for fn in active_scrapers]
    results = await asyncio.gather(*tasks)

    all_results = []
    for r in results:
        all_results.extend(r)

    all_results = [r for r in all_results if r.price_bdt > 0]

    return await filter_results(query, all_results)


async def run_all_scrapers_streaming(query: str):
    """
    নতুন: প্রতিটা scraper শেষ হওয়ার সাথে সাথেই তার batch filter+sort+
    image-enrich করে yield করে। TechLand-এর মতো slow scraper-এর জন্য
    আর পুরো request আটকে থাকবে না — fast scraper-গুলোর data সাথে সাথে যাবে।

    Trade-off: প্রতি batch আলাদাভাবে sort হয় (global sort না)।
    """
    active_scrapers = [
        fn for fn in SCRAPER_FUNCTIONS if SCRAPER_STATUS[fn.__name__]["enabled"]
    ]

    tasks = [asyncio.create_task(_safe_run(fn, query)) for fn in active_scrapers]

    for completed in asyncio.as_completed(tasks):
        batch = await completed
        batch = [r for r in batch if r.price_bdt > 0]
        if not batch:
            continue
        filtered_batch = await filter_results(query, batch)
        if filtered_batch:
            yield filtered_batch