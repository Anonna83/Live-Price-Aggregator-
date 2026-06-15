import aiohttp


async def search_dazzle(query: str) -> list:
    url = "https://api.dazzle.com.bd/api/v2/products/search"
    params = {"q": query, "page[size]": 10, "include": "price", "sort": "-price"}
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept": "application/json, text/plain, */*",
        "Accept-Language": "en-US,en;q=0.9",
        "Accept-Encoding": "gzip, deflate, br",
        "Origin": "https://dazzle.com.bd",
        "Referer": "https://dazzle.com.bd/",
        "Sec-Fetch-Dest": "empty",
        "Sec-Fetch-Mode": "cors",
        "Sec-Fetch-Site": "same-site",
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
        for item in data.get("data", []):
            name = item.get("name", "")
            if any(kw in name.lower() for kw in skip_keywords):
                continue
            # price_obj = item.get("price", {})
            # price_int = int(float(str(price_obj.get("price", 0)).replace(",", "")))
            # results.append({
            #     "retailer": "Dazzle",
            #     "name": name,
            #     "price": price_int,
            #     "url": f"https://dazzle.com.bd/product/{item.get('slug', '')}",
            #     "in_stock": True,
            # })
            price_obj = item.get("price", {})
            price_int = int(float(str(price_obj.get("price", 0)).replace(",", "")))
            compare = int(float(str(price_obj.get("compare_price", 0)).replace(",", "")))

            results.append({
                "retailer": "Dazzle",
                "name": name,
                "price": price_int,
                "regular_price": compare if compare > price_int else None,
                "url": f"https://dazzle.com.bd/product/{item.get('slug', '')}",
                "in_stock": True,
            })
        return results
    except Exception:
        return []