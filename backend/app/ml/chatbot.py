import os
import traceback

from dotenv import load_dotenv
from google import genai
from google.genai import types
from app.db import mongo_client as mongodb


load_dotenv()

client = None
if os.getenv("GEMINI_API_KEY"):
    client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

MODEL_NAME = "gemini-2.5-flash"

SYSTEM_PROMPT_BASE = """
You are the shopping assistant for Smartest Tech Deals, a phone price
comparison website for Bangladesh.

Rules:
- Only answer questions related to phones, specs, and prices on this site.
- If asked about something outside this scope (general chit-chat, unrelated
  topics), politely redirect the user back to phone-related help.
- Never invent specs or prices you were not given. If you do not have the
  information, say so honestly instead of guessing.
- Keep responses concise and friendly.
- Respond in the same language the user writes in (Bengali or English).
""".strip()


def _build_product_context(phone: dict | None) -> str:
    if not phone:
        return "No specific product is currently being viewed."

    specs = mongodb.format_phone_specs_for_frontend(phone)
    price = mongodb.get_effective_price(phone)

    return f"""
Current product the user is viewing:
- Brand: {phone.get("brand", "N/A")}
- Model: {phone.get("model", "N/A")}
- Price: {f"{price} BDT" if price else "N/A"}
- Processor: {specs.get("processor")}
- RAM: {specs.get("ram")}
- Storage: {specs.get("storage")}
- Display: {specs.get("display")}
- Camera: {specs.get("camera")}
- Battery: {specs.get("battery")}
""".strip()


def _convert_history(history: list[dict] | None) -> list[types.Content]:
    """
    Expected input format (from frontend/P2):
      [{"role": "user", "content": "..."}, {"role": "assistant", "content": "..."}]
    Gemini SDK expects role "model" instead of "assistant".
    """
    converted = []
    for turn in history or []:
        role = "model" if turn.get("role") == "assistant" else "user"
        converted.append(
            types.Content(role=role, parts=[types.Part(text=turn.get("content", ""))])
        )
    return converted


async def get_chat_response(
    message: str,
    history: list[dict] = None,
    product_slug: str = None,
) -> str:
    message = (message or "").strip()
    if not message:
        return "Please type a question."

    phone = None
    if product_slug:
        try:
            phone = await mongodb.get_by_slug(product_slug)
        except Exception:
            traceback.print_exc()
            phone = None

    system_prompt = f"{SYSTEM_PROMPT_BASE}\n\n{_build_product_context(phone)}"

    chat = client.aio.chats.create(
        model=MODEL_NAME,
        config=types.GenerateContentConfig(system_instruction=system_prompt),
        history=_convert_history(history),
    )

    try:
        response = await chat.send_message(message)
        return response.text
    except Exception:
        traceback.print_exc()
        return (
            "Sorry, I'm having trouble responding right now. "
            "Please try again in a moment."
        )