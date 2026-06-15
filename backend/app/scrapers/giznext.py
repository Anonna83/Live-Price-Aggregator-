import asyncio
import aiohttp

async def search_giznext(query: str) -> list:
    url = "https://api.giznext.com/api/v1/elastic/search"
    params = {
        "term": query,
        "country_code": "bd"
    }
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept": "application/json",
        "Referer": "https://giznext.com/",
        "Origin": "https://giznext.com",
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
        for item in data:
            # শুধু phone models নাও, comparison বাদ
            if item.get("entity") != "models":
                continue
            name = item.get("name") or item.get("title") or item.get("text", "")
            if any(kw in name.lower() for kw in skip_keywords):
                continue
            # price 0 হলে skip
            try:
                price_int = int(item.get("min_price", 0))
            except (ValueError, TypeError):
                price_int = 0

            if price_int == 0:
                continue

            results.append({
                "retailer": "GizNext",
                "name": item.get("text", ""),
                "price": price_int,
                "url": f"https://giznext.com{item.get('url', '')}",
                "in_stock": item.get("in_stock") == "1",
                "regular_price": None,
            })

        return results

    except Exception as e:
        print(f"GizNext error: {e}")
        return []