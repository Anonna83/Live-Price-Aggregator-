from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.ml.chatbot import get_chat_response

router = APIRouter()

class ChatRequest(BaseModel):
    message: str
    history: list[dict] = None
    product_slug: str = None

@router.post("/chat")
async def chat(body: ChatRequest):
    try:
        reply = await get_chat_response(
            message=body.message,
            history=body.history,
            product_slug=body.product_slug
        )
        return {"reply": reply}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))