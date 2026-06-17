from fastapi import APIRouter, Query
from typing import Optional
from app.db.mongo_client import get_products_filtered

router = APIRouter()

@router.get("/products")
async def get_products(
    brand: Optional[str] = None,
    min_price: Optional[int] = Query(None, ge=0),
    max_price: Optional[int] = Query(None, ge=0),
    page: int = Query(1, ge=1),
    limit: int = Query(20, le=100)
):
    products = await get_products_filtered(brand, min_price, max_price, limit, page)
    return {"products": products, "page": page, "limit": limit}