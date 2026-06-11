import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

load_dotenv()

_client = None


async def connect():
    global _client
    url = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
    db_name = os.getenv("MONGODB_DB_NAME", "bd_tech_aggregator")
    _client = AsyncIOMotorClient(url)
    print(f"MongoDB connected: {db_name}")
    collection = _client[db_name]["phone_specs"]
    await collection.create_index("slug", unique=True)
    print("Slug index created")


async def disconnect():
    global _client
    if _client:
        _client.close()
        print("MongoDB disconnected")


def _get_collection():
    if _client is None:
        raise RuntimeError("Call connect() first.")
    db_name = os.getenv("MONGODB_DB_NAME", "bd_tech_aggregator")
    return _client[db_name]["phone_specs"]


async def get_by_slug(slug: str):
    collection = _get_collection()
    result = await collection.find_one({"slug": slug})
    if result:
        result["_id"] = str(result["_id"])
    return result


async def search_by_name(query: str, limit: int = 10):
    collection = _get_collection()
    cursor = collection.find(
        {"$or": [
            {"model": {"$regex": query, "$options": "i"}},
            {"brand": {"$regex": query, "$options": "i"}}
        ]}
    ).limit(limit)
    results = []
    async for doc in cursor:
        doc["_id"] = str(doc["_id"])
        results.append(doc)
    return results


async def insert_phone(phone_doc: dict):
    collection = _get_collection()
    result = await collection.insert_one(phone_doc)
    return str(result.inserted_id)


async def insert_many_phones(phone_docs: list):
    collection = _get_collection()
    result = await collection.insert_many(phone_docs)
    return len(result.inserted_ids)


async def get_phone_specs(slug: str) -> dict | None:
    return await get_by_slug(slug)