import re
import aiohttp
from app.scrapers.keywords import skip_keywords

async def search_startech(query: str) -> list:
    url = "https://www.startech.com.bd/common/search_suggestion/index"
    params = {"keyword": query}
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept": "application/json, text/javascript, */*; q=0.01",
        "X-Requested-With": "XMLHttpRequest",
        "Referer": "https://www.startech.com.bd/",
    }

    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(url, params=params, headers=headers) as resp:
                if resp.status != 200:
                    return []
                data = await resp.json(content_type=None)

        results = []
        for item in data.get("products", []):
            if item.get("type") == "remainder_cnt":
                continue
            name = item.get("label", "")
            if any(kw in name.lower() for kw in skip_keywords):
                continue

            raw_regular = item.get("price", "0")
            raw_sale = item.get("special") or item.get("price", "0")

            regular_price = int(re.sub(r"[^\d]", "", raw_regular) or 0)
            price_int = int(re.sub(r"[^\d]", "", raw_sale) or 0)
            img_raw = item.get("thumb", "")
            img_url = img_raw.replace("80x80", "500x500")
            results.append({
                "retailer": "StarTech",
                "name": name,
                "price": price_int,
                "regular_price": regular_price if regular_price != price_int else None,
                "url": item.get("href", ""),
                "img_url": img_url,
                "in_stock": True,
            })
        return results
    except Exception:
        return []
