import asyncio
import aiohttp

async def search_shopz(query: str) -> list:
    url = "https://www.shopz.com.bd/api/v1/products/search/fast"
    params = {"q": query, "limit": 20}
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept": "application/json",
        "Referer": "https://www.shopz.com.bd/",
        "Origin": "https://www.shopz.com.bd",
    }

    skip_keywords = [
        # accessories
        "case", "cover", "charger", "cable", "earphone",
        "buds", "glass", "protector", "holder", "adapter",
        "hub", "stand", "power bank", "tempered", "screen",
        # laptops & others
        "laptop", "notebook", "macbook", "chromebook",
        "tablet", "ipad", "watch", "smartwatch", "band",
        "monitor", "keyboard", "mouse", "router", "modem",
        "printer", "scanner", "camera", "speaker", "headphone",
        "headset", "airpods", "processor", "ram", "ssd", "hdd",
        "graphics", "gpu", "cpu", "motherboard", "cooler",
        "ups", "charger", "tv", "television",
    ]

    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(url, params=params, headers=headers) as resp:
                if resp.status != 200:
                    return []
                data = await resp.json(content_type=None)

        results = []
        for item in data.get("products", []):
            name = item.get("name", "")

            if any(kw in name.lower() for kw in skip_keywords):
                continue

            try:
                price_int = int(float(str(item.get("price", 0))))
            except (ValueError, TypeError):
                price_int = 0

            if price_int == 0:
                continue

            slug = item.get("slug", "")
            results.append({
                "retailer": "Shopz",
                "name": name,
                "price": price_int,
                "url": f"https://www.shopz.com.bd/product/{slug}",
                "in_stock": True,
                "regular_price": None,
            })

        return results

    except Exception as e:
        print(f"Shopz error: {e}")
        return []
