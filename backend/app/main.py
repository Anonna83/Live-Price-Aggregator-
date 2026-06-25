from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
import subprocess
from app.core.config import settings
from app.db.mongo_client import connect as mongo_connect, disconnect as mongo_disconnect
from app.db.postgresql import connect as pg_connect, disconnect as pg_disconnect
from app.api.v1 import search, admin, redirect, compare, phones, clicks, brands, events, chat

limiter = Limiter(key_func=get_remote_address)

scheduler = BackgroundScheduler(timezone="Asia/Dhaka")

@scheduler.scheduled_job(CronTrigger(hour=23, minute=59))
def run_weekly_snapshot():
    subprocess.run(["python", "app/ml/post_trending.py", "--mode", "weekly"])


@asynccontextmanager
async def lifespan(app: FastAPI):
    await mongo_connect()
    await pg_connect()
    scheduler.start()
    print("✅ Scheduler started")
    yield
    scheduler.shutdown()
    print("🔌 Scheduler stopped")
    await mongo_disconnect()
    await pg_disconnect()

app = FastAPI(title="MobilePrice API", version="1.0.0", lifespan=lifespan)

app.state.limiter = limiter

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.allowed_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request: Request, exc: RateLimitExceeded):
    return JSONResponse(
        status_code=429,
        content={"error": f"Rate limit exceeded: {exc.detail}", "code": 429},
    )


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": exc.detail, "code": exc.status_code},
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=422,
        content={
            "error": "Invalid request data",
            "code": 422,
            "details": exc.errors(),
        },
    )


@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"error": "Internal server error", "code": 500},
    )


app.include_router(search.router, prefix="/api/v1")
app.include_router(admin.router, prefix="/api/v1/admin")
app.include_router(redirect.router, prefix="/api/v1/redirect")
app.include_router(compare.router, prefix="/api/v1")
app.include_router(phones.router, prefix="/api/v1")
app.include_router(clicks.router, prefix="/api/v1")
app.include_router(brands.router, prefix="/api/v1")
app.include_router(events.router, prefix="/api/v1/events")
app.include_router(chat.router, prefix="/api/v1")


@app.get("/health")
async def health():
    return {"status": "ok"}