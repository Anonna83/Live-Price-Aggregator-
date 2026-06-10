import aiohttp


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
            price = item.get("discounted_price") or item.get("price", 0)
            price_int = int(float(str(price).replace(",", "")))
            in_stock = "stock" in item.get("stockStatus", "").lower()
            results.append({
                "retailer": "Gadget & Gear",
                "name": item.get("name", ""),
                "price": price_int,
                "url": f"https://gadgetandgear.com/product/{item.get('slug', '')}",
                "in_stock": in_stock,
            })
        return results
    except Exception:
        return []