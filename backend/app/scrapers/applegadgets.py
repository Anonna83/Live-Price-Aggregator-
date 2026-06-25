import aiohttp
from app.scrapers.keywords import skip_keywords
async def search_applegadgets(query: str) -> list:
    url = "https://storeapi.applegadgetsbd.com/api/mini-search"
    payload = {"search_term": query}
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept": "application/json",
        "Content-Type": "application/json",
        "Referer": "https://www.applegadgetsbd.com/",
        "Origin": "https://www.applegadgetsbd.com",
    }

    try:
        async with aiohttp.ClientSession() as session:
            async with session.post(url, json=payload, headers=headers) as resp:
                if resp.status != 200:
                    return []
                data = await resp.json(content_type=None)

        results = []
        for item in data.get("products", []):
            name = item.get("name", "")
            if any(kw in name.lower() for kw in skip_keywords):
                continue

            variant = item.get("variant", {})
            in_stock = variant.get("status") == "in-stock"

            urls = item.get("urls", [])
            slug = urls[0].get("slug", "") if urls else ""

            price_int = 0
            prices = variant.get("prices", [])
            if prices:
                price_value = prices[0].get("price", {}).get("value", 0)
                try:
                    price_int = int(float(str(price_value).replace(",", "")))
                except (ValueError, TypeError):
                    price_int = 0

            media = item.get("media", [])
            img_url = ""
            if media:
                file_name = media[0].get("file_name", "")
                if file_name:
                    img_url = f"https://adminapi.applegadgetsbd.com/storage/media/large/{file_name}"

            results.append({
                "retailer": "Apple Gadgets",
                "name": name,
                "price": price_int,
                "url": f"https://www.applegadgetsbd.com/product/{slug}",
                "img_url": img_url,
                "in_stock": in_stock,
                "regular_price": None,
            })

        return results

    except Exception:
        return []
