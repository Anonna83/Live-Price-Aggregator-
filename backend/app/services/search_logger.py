# app/services/search_logger.py

async def log_search(raw_query: str, norm_query: str, result_count: int, ip: str):
    print(f"Log Search: {raw_query}, count: {result_count}, ip: {ip}")

async def log_click(norm_query: str, retailer: str, ip: str):
    print(f"Log Click: {retailer}, query: {norm_query}, ip: {ip}")