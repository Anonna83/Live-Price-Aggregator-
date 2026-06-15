import asyncio
import aiohttp
import re

async def search_phonebd(query: str) -> list:
    url = "https://www.phonebd.net/search/suggestions"
    params = {"q": query}
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept": "application/json",
        "Referer": "https://www.phonebd.net/",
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
            # শুধু product type নাও
            if item.get("type") != "product":
                continue
            name = item.get("name") or item.get("title") or item.get("text", "")
            if any(kw in name.lower() for kw in skip_keywords):
                continue
            # ৳ আর comma remove করো
            raw_price = item.get("price", "0")
            price_int = 0
            try:
                price_int = int(re.sub(r"[^\d]", "", raw_price))
            except ValueError:
                price_int = 0

            results.append({
                "retailer": "PhoneBD",
                "name": item.get("title", ""),
                "price": price_int,
                "url": item.get("url", ""),
                "in_stock": True,
                "regular_price": None,
            })

        return results

    except Exception as e:
        print(f"PhoneBD error: {e}")
        return []
