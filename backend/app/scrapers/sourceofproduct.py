import asyncio
import aiohttp
import re
from bs4 import BeautifulSoup

async def search_sourceofproduct(query: str) -> list:
    url = "https://sourceofproduct.com/"
    params = {"wc-ajax": "aws_action"}
    data = {
        "action": "aws_action",
        "keyword": query,
        "typedata": "json",
        "lang": "",
        "aws_page": "1",
    }
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept": "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
        "Referer": "https://sourceofproduct.com/",
        "Origin": "https://sourceofproduct.com",
        "X-Requested-With": "XMLHttpRequest",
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
            async with session.post(url, params=params, data=data, headers=headers) as resp:
                if resp.status != 200:
                    return []
                data_json = await resp.json(content_type=None)

        products = data_json.get("products", [])
        results = []

        for item in products:
            # title এ HTML tags আছে — strip করো
            raw_title = item.get("title", "")
            name = BeautifulSoup(raw_title, "lxml").get_text().strip()

            if any(kw in name.lower() for kw in skip_keywords):
                continue

            # f_price already clean integer string
            try:
                price_int = int(float(str(item.get("f_price", 0))))
            except (ValueError, TypeError):
                price_int = 0

            in_stock = item.get("f_stock", False)

            results.append({
                "retailer": "Source of Product",
                "name": name,
                "price": price_int,
                "url": item.get("link", ""),
                "in_stock": in_stock,
                "regular_price": None,
            })

        return results

    except Exception as e:
        print(f"Source of product error: {e}")
        return []
