from fastapi import APIRouter, Request
from pydantic import BaseModel
from typing import Literal
from app.db.postgresql import log_click, hash_ip

router = APIRouter()


class ClickPayload(BaseModel):
    slug: str
    norm_query: str
    retailer: str
    source: Literal["search", "compare", "popular"]


@router.post("/clicks")
async def log_click_event(payload: ClickPayload, request: Request):
    """Log a user click event."""
    ip_hash = hash_ip(request.client.host)
    await log_click(
        norm_query=payload.norm_query,
        retailer=payload.retailer,
        ip_hash=ip_hash,
        slug=payload.slug,
        source=payload.source,
    )
    return {"status": "logged"}