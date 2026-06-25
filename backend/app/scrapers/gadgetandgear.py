import aiohttp
from app.scrapers.keywords import skip_keywords

async def search_gadgetgear(query: str) -> list:
    url = "https://api-v3.gadgetandgear.com/api/v1/product/storefront/search/elasticsearch"
    params = {"search": query, "currentPage": 1, "perPage": 20}
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept": "application/json",
        "Referer": "https://gadgetandgear.com/",
        "Origin": "https://gadgetandgear.com",
    }

    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(url, params=params, headers=headers) as resp:
                if resp.status != 200:
                    return []
                data = await resp.json(content_type=None)
        results = []
        for item in data.get("data", []):
            name = item.get("name") or item.get("title") or item.get("text", "")
            if any(kw in name.lower() for kw in skip_keywords):
                continue

            thumbnail = item.get("thumbnail", "")
            if thumbnail and not thumbnail.startswith("http"):
                img_url = f"https://assets.gadgetandgear.com/upload/{thumbnail}"
            else:
                img_url = thumbnail

            regular = item.get("price", 0)
            sale = item.get("discounted_price") or regular

            try:
                price_int = int(float(str(sale).replace(",", "")))
                regular_price = int(float(str(regular).replace(",", "")))
            except:
                price_int = 0
                regular_price = 0

            results.append({
                "retailer": "Gadget & Gear",
                "name": item.get("name", ""),
                "price": price_int,
                "regular_price": regular_price if regular_price > price_int else None,
                "url": f"https://gadgetandgear.com/product/{item.get('slug', '')}",
                "img_url":img_url,
                "in_stock": "stock" in item.get("stockStatus", "").lower(),
            })
        return results
    except Exception:
        return []
