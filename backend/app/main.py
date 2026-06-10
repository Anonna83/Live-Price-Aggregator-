# app/main.py

from fastapi import FastAPI
from contextlib import asynccontextmanager
from app.api.v1 import search, admin, redirect, compare
from app.db.postgresql import connect as pg_connect, disconnect as pg_disconnect
from app.db.mongo_client import connect as mongo_connect, disconnect as mongo_disconnect

@asynccontextmanager
async def lifespan(app: FastAPI):
    # স্টার্টআপের সময় ডাটাবেস কানেক্ট হবে
    await pg_connect()
    await mongo_connect()
    yield
    # শাটডাউনের সময় ডিসকানেক্ট হবে
    await pg_disconnect()
    await mongo_disconnect()

app = FastAPI(title="MobilePrice API", version="1.0.0", lifespan=lifespan)

# রাউটারগুলো রেজিস্ট্রেশন করুন
app.include_router(search.router, prefix="/api/v1")
app.include_router(admin.router, prefix="/api/v1")
app.include_router(redirect.router, prefix="/api/v1")
app.include_router(compare.router, prefix="/api/v1")

@app.get("/")
def root():
    return {"message": "Welcome to Smartest TechDeals API"}