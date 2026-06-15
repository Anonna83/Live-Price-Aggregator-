import asyncio
from playwright.async_api import async_playwright
from bs4 import BeautifulSoup
import re

async def search_techland(query: str) -> list:
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(
            viewport={"width": 1280, "height": 800}
        )
        page = await context.new_page()

        try:
            await page.goto("https://www.techlandbd.com", timeout=30000)
            await page.wait_for_timeout(2000)

            inputs = await page.query_selector_all("input")
            await inputs[1].click()
            await inputs[1].type(query, delay=100)

            # empty না হওয়া পর্যন্ত wait করো
            await page.wait_for_function(
                """() => {
                    const div = document.querySelector('div.overflow-y-auto.max-h-80');
                    return div && div.children.length > 0;
                }""",
                timeout=8000
            )
            await page.wait_for_timeout(500)

            html = await page.content()

        except Exception as e:
            print(f"TechLand error: {e}")
            return []
        finally:
            await browser.close()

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

    soup = BeautifulSoup(html, "lxml")
    dropdown = soup.select_one("div.overflow-y-auto.max-h-80")
    if not dropdown:
        print("Dropdown not found")
        return []

    results = []
    for item in dropdown.select("a.block"):
        name_tag = item.select_one("p.text-sm.font-medium")
        if not name_tag:
            continue
        name = name_tag.text.strip()

        if any(kw in name.lower() for kw in skip_keywords):
            continue

        url = item.get("href", "")

        price_tag = item.select_one("p.text-xs.font-bold.text-gray-700")
        price_int = 0
        if price_tag:
            for span in price_tag.find_all("span"):
                span.decompose()
            raw_price = re.sub(r"[^\d]", "", price_tag.text)
            try:
                price_int = int(raw_price)
            except ValueError:
                price_int = 0

        stock_tag = item.select_one("span.text-red-600, span.text-green-600")
        in_stock = True
        if stock_tag:
            in_stock = "out" not in stock_tag.text.lower()

        # results.append({
        #     "retailer": "TechLand",
        #     "name": name,
        #     "price": price_int,
        #     "url": url,
        #     "in_stock": in_stock,
        # })
        regular_price = None
        strike_tag = item.select_one("span.line-through, span.text-gray-400")
        if strike_tag:
            raw_strike = re.sub(r"[^\d]", "", strike_tag.text)
            try:
                regular_price = int(raw_strike) if raw_strike else None
            except ValueError:
                regular_price = None

        results.append({
            "retailer": "TechLand",
            "name": name,
            "price": price_int,
            "regular_price": regular_price,
            "url": url,
            "in_stock": in_stock,
        })

    return results