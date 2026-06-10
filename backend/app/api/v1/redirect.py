from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import RedirectResponse
from app.services.search_logger import log_click
import json, time
from pathlib import Path

router = APIRouter()

AFFILIATE_CONFIG = json.loads(
    (Path(__file__).parent.parent.parent / "core" / "affiliate.json").read_text()
)

_url_store: dict[str, str] = {}
_query_store: dict[str, str] = {}  # product_id → norm_query mapping

def register_url(retailer: str, product_id: str, url: str, norm_query: str = ""):
    """Scraper result থেকে URL register করো"""
    _url_store[f"{retailer}:{product_id}"] = url
    if norm_query:
        _query_store[product_id] = norm_query

def build_affiliate_url(retailer: str, product_url: str) -> str:
    config = AFFILIATE_CONFIG.get(retailer.lower())
    if not config:
        return product_url

    separator = "&" if "?" in product_url else "?"
    params = (
        f"utm_source={config['utm_source']}"
        f"&utm_medium={config['utm_medium']}"
        f"&utm_campaign={config['utm_campaign']}"
    )
    return f"{product_url}{separator}{params}"

@router.get("/{retailer}/{product_id}")
async def redirect_to_retailer(retailer: str, product_id: str, request: Request):
    start = time.time()
    ip = request.client.host

    key = f"{retailer}:{product_id}"
    product_url = _url_store.get(key)

    if not product_url:
        raise HTTPException(status_code=404, detail="Product not found")

    # Click log করো redirect এর আগে
    norm_query = _query_store.get(product_id, "")
    await log_click(norm_query=norm_query, retailer=retailer, ip=ip)

    affiliate_url = build_affiliate_url(retailer, product_url)

    elapsed = (time.time() - start) * 1000
    print(f"[Redirect] {retailer}/{product_id} → {elapsed:.1f}ms")

    return RedirectResponse(url=affiliate_url, status_code=302)