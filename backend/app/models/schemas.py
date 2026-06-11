from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class ProductResult(BaseModel):
    retailer_name: str
    retailer_logo: str
    product_title: str
    price_bdt: int
    availability: str  # "in_stock" | "out_of_stock" | "unknown"
    product_url: str
    match_score: float
    scraped_at: datetime
    base_model_slug: Optional[str] = None