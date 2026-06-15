import asyncio
import json
import re
from playwright.async_api import async_playwright
from bs4 import BeautifulSoup

async def search_rio(query: str) -> list:
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()

        try:
            await page.goto("https://riointernational.com.bd", timeout=30000)
            await page.wait_for_load_state("networkidle")

            token = await page.evaluate("""
                () => {
                    const meta = document.querySelector('meta[name="csrf-token"]');
                    return meta ? meta.getAttribute('content') : null;
                }
            """)

            if not token:
                return []

            result = await page.evaluate(f"""
                async () => {{
                    const formData = new FormData();
                    formData.append('search_keyword', '{query}');
                    formData.append('_token', '{token}');
                    const res = await fetch('https://riointernational.com.bd/product/live/search', {{
                        method: 'POST',
                        headers: {{
                            'X-Requested-With': 'XMLHttpRequest',
                            'X-CSRF-TOKEN': '{token}',
                        }},
                        body: formData
                    }});
                    return await res.text();
                }}
            """)

        except Exception as e:
            print(f"Rio error: {e}")
            return []
        finally:
            await browser.close()

    # JSON parse করো
    try:
        data = json.loads(result)
        html = data.get("searchResults", "")
    except Exception:
        return []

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
    results = []

    for item in soup.select("li.live_search_item"):
        link = item.select_one("a.live_search_product_link")
        if not link:
            continue

        name_tag = item.select_one("h6.live_search_product_title")
        name = name_tag.text.strip() if name_tag else ""

        if any(kw in name.lower() for kw in skip_keywords):
            continue

        url = link.get("href", "")

        # price range থেকে minimum নাও
        price_tag = item.select_one("span.live_search_product_price")
        price_int = 0
        if price_tag:
            prices = re.findall(r"[\d,]+", price_tag.text)
            if prices:
                try:
                    price_int = int(prices[0].replace(",", ""))
                except ValueError:
                    price_int = 0

        results.append({
            "retailer": "Rio International",
            "name": name,
            "price": price_int,
            "url": url,
            "in_stock": True,
            "regular_price": None,
        })

    return results
