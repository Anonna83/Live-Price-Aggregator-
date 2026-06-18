from fastapi import APIRouter
from app.db.mongo_client import get_brands

router = APIRouter()


@router.get("/brands")
async def list_brands():
    return await get_brands()