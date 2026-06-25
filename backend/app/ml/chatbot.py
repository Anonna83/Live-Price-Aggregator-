import os
import json
import asyncio
import traceback

from dotenv import load_dotenv
from google import genai
from google.genai import types
from google.genai import errors as genai_errors
from app.db import mongo_client as mongodb


load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

_default_chain = "gemini-2.5-flash,gemini-2.5-flash-lite"
MODEL_CHAIN = [
    name.strip()
    for name in os.getenv("GEMINI_MODEL_CHAIN", _default_chain).split(",")
    if name.strip()
]

MAX_RETRIES_PER_MODEL = 2
RETRY_BASE_DELAY_SECONDS = 1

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

PHONE_EXTRACTION_PROMPT_TEMPLATE = """
You extract phone names mentioned in a user message for a phone shopping
assistant. Respond ONLY with a valid JSON object, no other text, no
markdown code fences.

Schema:
{{"phone_name": string or null}}

Rules:
- "phone_name" is the brand and model exactly as mentioned by the user
  (for example "samsung s24", "Redmi Note 13").
- If the user did not mention any specific phone, "phone_name" must be
  null.
- Do not invent a phone name if none was mentioned.
- If the message is in Bengali, keep the phone name as written; do not
  translate it.

User message: "{message}"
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


def _parse_json_response(raw_text: str) -> dict:
    text = (raw_text or "").strip()
    if text.startswith("```"):
        text = text.strip("`")
        if text.lower().startswith("json"):
            text = text[4:]
        text = text.strip()
    return json.loads(text)


def _is_quota_exhausted(error: Exception) -> bool:
    return isinstance(error, genai_errors.ClientError) and "RESOURCE_EXHAUSTED" in str(error)


async def _run_with_model_chain(call_fn):
    """
    Tries each model in MODEL_CHAIN, in order, until one succeeds.

    call_fn: an async callable that takes a model_name and returns the
    response text, raising on failure.

    Behavior per model:
    - 503 ServerError (transient, high demand): retried with exponential
      backoff a few times before moving to the next model.
    - 429 ClientError with RESOURCE_EXHAUSTED (daily free-tier quota
      used up for that model): not retried on the same model, since
      retrying will not help until the quota resets. Moves straight to
      the next model in the chain.
    - Any other error: not retried, moves to the next model in the
      chain.

    Returns (response_text, None) on success, or (None, last_error) if
    every model in the chain failed.
    """
    last_error: Exception | None = None

    for model_name in MODEL_CHAIN:
        for attempt in range(MAX_RETRIES_PER_MODEL):
            try:
                result = await call_fn(model_name)
                return result, None
            except genai_errors.ServerError as e:
                last_error = e
                traceback.print_exc()
                if attempt < MAX_RETRIES_PER_MODEL - 1:
                    delay_seconds = RETRY_BASE_DELAY_SECONDS * (2 ** attempt)
                    await asyncio.sleep(delay_seconds)
                    continue
                break
            except genai_errors.ClientError as e:
                last_error = e
                traceback.print_exc()
                break
            except Exception as e:
                last_error = e
                traceback.print_exc()
                break

    return None, last_error


async def _extract_mentioned_phone_name(message: str) -> str | None:
    """
    Uses a separate, lightweight Gemini call to detect whether the user
    mentioned a specific phone in their message. Returns the phone name
    as written by the user, or None if no phone was mentioned or every
    model in the chain failed to respond.
    """
    prompt = PHONE_EXTRACTION_PROMPT_TEMPLATE.format(message=message)

    async def call_fn(model_name: str) -> str:
        response = await client.aio.models.generate_content(
            model=model_name,
            contents=prompt,
        )
        return response.text

    raw_text, _ = await _run_with_model_chain(call_fn)
    if raw_text is None:
        return None

    try:
        data = _parse_json_response(raw_text)
        phone_name = data.get("phone_name")
        if isinstance(phone_name, str) and phone_name.strip():
            return phone_name.strip()
        return None
    except Exception:
        traceback.print_exc()
        return None


async def _lookup_phone_by_name(phone_name: str) -> dict | None:
    """
    Finds the best matching phone document for a free-text phone name
    using the existing suggest_phones fuzzy lookup, then fetches the
    full document by slug.
    """
    try:
        candidates = await mongodb.suggest_phones(phone_name, limit=1)
    except Exception:
        traceback.print_exc()
        return None

    if not candidates:
        return None

    slug = candidates[0].get("slug")
    if not slug:
        return None

    try:
        return await mongodb.get_by_slug(slug)
    except Exception:
        traceback.print_exc()
        return None


async def _resolve_product_context(message: str, product_slug: str | None) -> dict | None:
    """
    Determines which phone (if any) should be used to build the product
    context block. If product_slug is provided, it takes priority. If
    not, attempts to detect a phone mentioned in the message itself.
    """
    if product_slug:
        try:
            return await mongodb.get_by_slug(product_slug)
        except Exception:
            traceback.print_exc()
            return None

    mentioned_name = await _extract_mentioned_phone_name(message)
    if not mentioned_name:
        return None

    return await _lookup_phone_by_name(mentioned_name)


async def _send_chat_with_fallback(
    message: str,
    system_prompt: str,
    history: list[dict] | None,
) -> str:
    history_contents = _convert_history(history)

    async def call_fn(model_name: str) -> str:
        chat = client.aio.chats.create(
            model=model_name,
            config=types.GenerateContentConfig(system_instruction=system_prompt),
            history=history_contents,
        )
        response = await chat.send_message(message)
        return response.text

    reply, error = await _run_with_model_chain(call_fn)
    if reply is not None:
        return reply

    if _is_quota_exhausted(error):
        return (
            "Sorry, the AI assistant has reached its free daily usage "
            "limit. Please try again after some time, or tomorrow."
        )

    if isinstance(error, genai_errors.ServerError):
        return (
            "The AI assistant is currently experiencing high demand and "
            "could not respond after several attempts. Please try again "
            "in a moment."
        )

    return (
        "Sorry, I'm having trouble responding right now. "
        "Please try again in a moment."
    )


async def get_chat_response(
    message: str,
    history: list[dict] = None,
    product_slug: str = None,
) -> str:
    message = (message or "").strip()
    if not message:
        return "Please type a question."

    phone = await _resolve_product_context(message, product_slug)
    system_prompt = f"{SYSTEM_PROMPT_BASE}\n\n{_build_product_context(phone)}"

    return await _send_chat_with_fallback(message, system_prompt, history)