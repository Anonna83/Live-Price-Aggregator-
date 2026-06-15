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
            name = item.get("name") or item.get("title") or item.get("text", "")
            if any(kw in name.lower() for kw in skip_keywords):
                continue
            # price = item.get("discounted_price") or item.get("price", 0)
            # price_int = int(float(str(price).replace(",", "")))
            # in_stock = "stock" in item.get("stockStatus", "").lower()
            # results.append({
            #     "retailer": "Gadget & Gear",
            #     "name": item.get("name", ""),
            #     "price": price_int,
            #     "url": f"https://gadgetandgear.com/product/{item.get('slug', '')}",
            #     "in_stock": in_stock,
            # })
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
                "in_stock": "stock" in item.get("stockStatus", "").lower(),
            })
        return results
    except Exception:
        return []