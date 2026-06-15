import asyncio
from playwright.async_api import async_playwright

async def get_competetive_price(product_name):
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()

        await page.goto("https://pricee.com/?q={}".format(product_name)) 

        # Wait for the element
        await page.wait_for_selector("a[title] span.ng-binding", timeout=40000)
        await page.wait_for_selector(".pd-price.ng-binding.ng-scope", timeout=40000)
        await page.wait_for_selector("a.pd-str-logo", timeout=40000)


        # Get the text content
        product_name = await page.inner_text("a[title] span.ng-binding")
        product_price = await page.inner_text(".pd-price.ng-binding.ng-scope")
        store_name = await page.inner_text("a.pd-str-logo")


        return([product_name,product_price,store_name])
    

        