from fastapi import APIRouter, Request
from pydantic import BaseModel
from typing import Literal

router = APIRouter()


class ClickPayload(BaseModel):
    slug: str
    norm_query: str
    retailer: str
    source: Literal["search", "compare", "popular"]


@router.post("/clicks")
async def log_click_event(payload: ClickPayload, request: Request):
    """
    Log a user click event.

    TODO: P4 migration pending — `slug` and `source` are accepted here
    but not yet persisted to DB. Once `log_click()` supports them,
    pass payload.slug and payload.source through.
    """
    # from app.db.postgresql import log_click, hash_ip
    # ip_hash = hash_ip(request.client.host)
    # await log_click(
    #     norm_query=payload.norm_query,
    #     retailer=payload.retailer,
    #     ip_hash=ip_hash,
    #     # slug=payload.slug,      # enable after P4 migration
    #     # source=payload.source,  # enable after P4 migration
    # )

    return {"status": "logged", "note": "pending P4 migration for slug/source persistence"}