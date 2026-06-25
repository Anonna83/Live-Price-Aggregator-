from app.db.postgresql import log_search as pg_log_search, log_click as pg_log_click, hash_ip

async def log_search(raw_query: str, norm_query: str, result_count: int, ip: str, was_corrected: bool = False):
    hashed = hash_ip(ip)
    await pg_log_search(raw_query, norm_query, result_count, hashed, was_corrected)

async def log_click(norm_query: str, retailer: str, ip: str):
    hashed = hash_ip(ip)
    await pg_log_click(norm_query, retailer, hashed)