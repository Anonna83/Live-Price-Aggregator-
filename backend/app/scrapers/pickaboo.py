import aiohttp


async def search_pickaboo(query: str) -> list:
    url = "https://searchserverapi.com/getresults"
    params = {
        "api_key": "6W7Z0N7U0T",
        "q": query,
        "maxResults": 20,
        "startIndex": 0,
        "restrictBy[visibility]": "3|4",
        "restrictBy[status]": "1",
    }
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept": "application/json",
        "Referer": "https://pickaboo.com/",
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
        for item in data.get("items", []):
            name = item.get("name") or item.get("title") or item.get("text", "")
            if any(kw in name.lower() for kw in skip_keywords):
                continue
            # price_int = int(float(str(item.get("price", 0)).replace(",", "")))
            # in_stock = int(item.get("quantity", 0)) > 0
            # results.append({
            #     "retailer": "Pickaboo",
            #     "name": item.get("title", ""),
            #     "price": price_int,
            #     "url": f"https://pickaboo.com/product-detail/{item.get('url_key', '')}",
            #     "in_stock": in_stock,
            # })
            try:
                price_int = int(float(str(item.get("price", 0)).replace(",", "")))
                list_price = int(float(str(item.get("list_price", 0)).replace(",", "")))
            except:
                price_int = 0
                list_price = 0

            results.append({
                "retailer": "Pickaboo",
                "name": item.get("title", ""),
                "price": price_int,
                "regular_price": list_price if list_price > price_int else None,
                "url": f"https://pickaboo.com/product-detail/{item.get('url_key', '')}",
                "in_stock": int(item.get("quantity", 0)) > 0,
            })
        return results
    except Exception:
        return []