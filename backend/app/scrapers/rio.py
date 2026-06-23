import asyncio
import json
import re
from playwright.async_api import async_playwright
from bs4 import BeautifulSoup
from app.scrapers.keywords import skip_keywords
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

    try:
        data = json.loads(result)
        html = data.get("searchResults", "")
    except Exception:
        return []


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

        price_tag = item.select_one("span.live_search_product_price")
        price_int = 0
        if price_tag:
            prices = re.findall(r"[\d,]+", price_tag.text)
            if prices:
                try:
                    price_int = int(prices[0].replace(",", ""))
                except ValueError:
                    price_int = 0

        img_tag = item.select_one("img.live_search_product_image")
        img_url = img_tag.get("src", "") if img_tag else ""
        results.append({
            "retailer": "Rio International",
            "name": name,
            "price": price_int,
            "url": url,
            "img_url":img_url,
            "in_stock": True,
        })

    return results
