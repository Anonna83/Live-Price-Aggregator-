from fastapi import APIRouter, Request
from pydantic import BaseModel, field_validator
from typing import Literal
from app.db.postgresql import log_click, hash_ip

router = APIRouter()

VALID_RETAILERS = {"applegadgets", "dazzle", "gadgetandgear", "giznext", "mobiledokan", "phonebd", "pichaboo", "rio", "rmti", "shopz", "sourceofproduct", "startech", "sumashtech", "techland"}


class ClickPayload(BaseModel):
    slug: str
    norm_query: str
    retailer: str
    source: Literal["search", "compare", "popular"]

    @field_validator("retailer")
    @classmethod
    def validate_retailer(cls, v: str) -> str:
        normalized = v.strip().lower()
        if normalized not in VALID_RETAILERS:
            raise ValueError(f"Invalid retailer '{v}'. Must be one of: {sorted(VALID_RETAILERS)}")
        return normalized


@router.post("/clicks/buy-now")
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