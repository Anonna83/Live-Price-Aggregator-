from fastapi import APIRouter
from pydantic import BaseModel
from datetime import datetime
from app.db.postgresql import log_click_event

router = APIRouter()


class ClickEventIn(BaseModel):
    type: str
    query: str
    product_id: str
    site: str
    clicked_at: datetime


@router.post("/click")
async def post_click_event(data: ClickEventIn):
    await log_click_event(
        event_type=data.type,
        query=data.query,
        product_id=data.product_id,
        site=data.site,
        clicked_at=data.clicked_at,
    )
    return {"status": "ok"}