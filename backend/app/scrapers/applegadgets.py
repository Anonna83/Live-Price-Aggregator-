import aiohttp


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

            results.append({
                "retailer": "Apple Gadgets",
                "name": name,
                "price": price_int,
                "url": f"https://www.applegadgetsbd.com/product/{slug}",
                "in_stock": in_stock,
                "regular_price": None,
            })

        return results

    except Exception:
        return []