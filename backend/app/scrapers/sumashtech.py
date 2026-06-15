import aiohttp


async def search_sumash(query: str) -> list:
    url = "https://api.sumashtech.com/api/suggestion"
    params = {"keyword": query}
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept": "application/json",
        "Referer": "https://sumashtech.com/",
        "Origin": "https://sumashtech.com",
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
        items = data if isinstance(data, list) else data.get("data", [])
        results = []
        for item in items:
            name = item.get("name", "")
            if any(kw in name.lower() for kw in skip_keywords):
                continue
            # price = item.get("discount_price") or item.get("price", 0)
            # price_int = int(float(str(price).replace(",", "")))
            # results.append({
            #     "retailer": "Sumash Tech",
            #     "name": name,
            #     "price": price_int,
            #     "url": f"https://sumashtech.com/product/{item.get('slug', '')}",
            #     "in_stock": item.get("status") == 1,
            # })
            regular = item.get("price", 0)
            sale = item.get("discount_price") or regular

            try:
                price_int = int(float(str(sale).replace(",", "")))
                regular_price = int(float(str(regular).replace(",", "")))
            except:
                price_int = 0
                regular_price = 0

            results.append({
                "retailer": "Sumash Tech",
                "name": name,
                "price": price_int,
                "regular_price": regular_price if regular_price > price_int else None,
                "url": f"https://sumashtech.com/product/{item.get('slug', '')}",
                "in_stock": item.get("status") == 1,
            })
        return results
    except Exception:
        return []