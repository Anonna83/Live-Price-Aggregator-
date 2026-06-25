import os
import asyncio
import traceback

from dotenv import load_dotenv
from google import genai
from google.genai import types
from google.genai import errors as genai_errors


load_dotenv()

client = None
if os.getenv("GEMINI_API_KEY"):
    client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

_default_chain = "gemini-2.5-flash,gemini-2.5-flash-lite"
MODEL_CHAIN = [
    name.strip()
    for name in os.getenv("GEMINI_MODEL_CHAIN", _default_chain).split(",")
    if name.strip()
]

MAX_RETRIES_PER_MODEL = 2
RETRY_BASE_DELAY_SECONDS = 1

SYSTEM_PROMPT = """
You are the shopping assistant for Smartest Tech Deals, a phone price
comparison website for Bangladesh.

Rules:
- Only answer questions related to phones, specs, and prices.
- If asked about something outside this scope (general chit-chat, unrelated
  topics), politely redirect the user back to phone-related help.
- Use your own general knowledge to answer questions about phone specs and
  pricing. If you are not fully certain about a detail (for example, a very
  recently released phone, or exact current market price in Bangladesh),
  say so honestly instead of stating it with full confidence.
- Keep responses concise and friendly.
- Respond in the same language the user writes in (Bengali or English).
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
      used up for that model): not retried on the same model, moves
      straight to the next model in the chain.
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


async def _send_chat_with_fallback(
    message: str,
    history: list[dict] | None,
) -> str:
    history_contents = _convert_history(history)

    async def call_fn(model_name: str) -> str:
        chat = client.aio.chats.create(
            model=model_name,
            config=types.GenerateContentConfig(system_instruction=SYSTEM_PROMPT),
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
    """
    product_slug is accepted for API compatibility with the existing
    /api/v1/chat endpoint, but is no longer used. This version answers
    directly from the model's own knowledge, without any database
    lookup.
    """
    message = (message or "").strip()
    if not message:
        return "Please type a question."

    return await _send_chat_with_fallback(message, history)