from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from app.api.v1 import search, admin, redirect, compare
from app.core.config import settings
from app.db.mongo_client import connect as mongo_connect, disconnect as mongo_disconnect
from app.db.postgresql import connect as pg_connect, disconnect as pg_disconnect
from app.api.v1 import phones
from app.api.v1 import clicks

limiter = Limiter(key_func=get_remote_address)

@asynccontextmanager
async def lifespan(app: FastAPI):
    await mongo_connect()
    await pg_connect()
    yield
    await mongo_disconnect()
    await pg_disconnect()

app = FastAPI(title="MobilePrice API", version="1.0.0", lifespan=lifespan)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.allowed_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(search.router, prefix="/api/v1")
app.include_router(admin.router, prefix="/api/v1/admin")
app.include_router(redirect.router, prefix="/api/v1/redirect")
app.include_router(compare.router, prefix="/api/v1")
app.include_router(phones.router, prefix="/api/v1")
app.include_router(clicks.router, prefix="/api/v1")

@app.get("/health")
async def health():
    return {"status": "ok"}