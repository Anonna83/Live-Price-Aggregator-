import os
import re
from collections import Counter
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
    await collection.create_index([("brand", 1), ("launch_price_bdt", 1)])
    
    print("Slug and Brand-Price indexes created")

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

def format_phone_specs_for_frontend(phone: dict) -> dict:
    if not phone:
        return {}
    processor = phone.get("processor")
    os_info = phone.get("os")
    if not processor or processor == "N/A":
        processor = "Specification Not Available"
    if not os_info or os_info == "N/A":
        os_info = "N/A"
    ram_gb = phone.get("ram_gb")
    ram_formatted = f"{ram_gb}GB" if ram_gb else "N/A"
    storage_options = phone.get("storage_options", [])
    if storage_options and isinstance(storage_options, list):
        storage_formatted = " / ".join([
            f"{st}GB" if st < 1024 else f"{st//1024}TB"
            for st in storage_options
        ])
    else:
        storage_formatted = "N/A"
    rear_cam = phone.get("rear_camera", "N/A")
    front_cam = phone.get("front_camera", "N/A")
    camera_formatted = f"Main: {rear_cam} | Selfie: {front_cam}"
    battery_mah = phone.get("battery_mah")
    battery_formatted = f"{battery_mah} mAh" if battery_mah else "N/A"
    if os_info != "N/A":
        battery_formatted += f" ({os_info})"
    image_url = phone.get("image_url") or None
    return {
        "processor": processor,
        "ram": ram_formatted,
        "storage": storage_formatted,
        "display": phone.get("display", "N/A"),
        "camera": camera_formatted,
        "battery": battery_formatted,
        "image_url": image_url
    }

def get_effective_price(phone: dict) -> int | None:
    if not phone:
        return None
    return phone.get("last_known_price") or phone.get("launch_price_bdt")

async def get_budget_phones(max_price: int, limit: int = 20) -> list:
    collection = _get_collection()
    pipeline = [
        {"$addFields": {
            "effective_price": {"$ifNull": ["$last_known_price", "$launch_price_bdt"]}
        }},
        {"$match": {
            "effective_price": {"$gt": 0, "$lte": max_price}
        }},
        {"$sort": {"effective_price": 1}},
        {"$limit": limit}
    ]

    results = []
    async for doc in collection.aggregate(pipeline):
        results.append({
            "slug": doc.get("slug"),
            "brand": doc.get("brand"),
            "model": doc.get("model"),
            "image_url": doc.get("image_url"),
            "launch_price_bdt": doc.get("launch_price_bdt"),
            "last_known_price": doc.get("last_known_price"),
            "price_bdt": doc.get("effective_price"),
        })
    return results

async def get_brands() -> list:
    collection = _get_collection()
    pipeline = [
        {"$match": {"brand": {"$nin": [None, ""]}}},
        {"$group": {
            "_id": {"$toLower": "$brand"},
            "count": {"$sum": 1},
            "names": {"$push": "$brand"}
        }},
        {"$sort": {"_id": 1}}
    ]
    results = []
    async for doc in collection.aggregate(pipeline):
        display_name = Counter(doc["names"]).most_common(1)[0][0]
        results.append({"brand": display_name, "count": doc["count"]})
    return results

async def get_model_series_names() -> list:
    collection = _get_collection()
    pipeline = [
        {"$match": {"model": {"$nin": [None, ""]}}},
        {"$project": {
            "series": {"$arrayElemAt": [{"$split": ["$model", " "]}, 0]}
        }},
        {"$group": {
            "_id": {"$toLower": "$series"},
            "count": {"$sum": 1},
            "names": {"$push": "$series"}
        }},
        {"$sort": {"_id": 1}}
    ]
    results = []
    async for doc in collection.aggregate(pipeline):
        display_name = Counter(doc["names"]).most_common(1)[0][0]
        results.append({"series": display_name, "count": doc["count"]})
    return results

async def get_products_filtered(brand: str = None, min_price: int = None, max_price: int = None, limit: int = 20, page: int = 1):
    collection = _get_collection()
    pipeline = []

    match_stage = {}
    if brand:
        brand_list = brand.split(',')
        if len(brand_list) > 1:
            match_stage["brand"] = {"$in": brand_list}
        else:
            match_stage["brand"] = brand
    if match_stage:
        pipeline.append({"$match": match_stage})

    pipeline.append({"$addFields": {
        "effective_price": {"$ifNull": ["$last_known_price", "$launch_price_bdt"]}
    }})

    if min_price is not None or max_price is not None:
        price_range = {}
        if min_price is not None:
            price_range["$gte"] = min_price
        if max_price is not None:
            price_range["$lte"] = max_price
        pipeline.append({"$match": {"effective_price": price_range}})

    skip = (page - 1) * limit
    pipeline.append({"$sort": {"effective_price": 1}})
    pipeline.append({"$skip": skip})
    pipeline.append({"$limit": limit})

    results = []
    async for doc in collection.aggregate(pipeline):
        doc["_id"] = str(doc["_id"])
        doc["price_bdt"] = doc.get("effective_price")
        results.append(doc)
    return results

async def suggest_phones(query: str, limit: int = 8) -> list:
    tokens = [t for t in query.strip().split() if t]
    if not tokens:
        return []

    conditions = [
        {"$or": [
            {"model": {"$regex": re.escape(t), "$options": "i"}},
            {"brand": {"$regex": re.escape(t), "$options": "i"}}
        ]}
        for t in tokens
    ]

    collection = _get_collection()
    cursor = collection.find(
        {"$and": conditions},
        {"slug": 1, "brand": 1, "model": 1, "image_url": 1}
    ).limit(limit)

    results = []
    async for doc in cursor:
        results.append({
            "slug": doc.get("slug"),
            "brand": doc.get("brand"),
            "model": doc.get("model"),
            "image_url": doc.get("image_url"),
        })
    return results

async def get_population_stats() -> dict:
    collection = _get_collection()
    total = await collection.count_documents({})
    seeded = await collection.count_documents({"launch_price_bdt": {"$gt": 0}})
    scraped = await collection.count_documents({"last_known_price": {"$gt": 0}})
    has_image = await collection.count_documents({"image_url": {"$nin": [None, ""]}})
    return {
        "total_phones": total,
        "manually_seeded_launch_price": seeded,
        "scraper_populated_last_known_price": scraped,
        "still_unpopulated": total - seeded,
        "phones_with_image_url": has_image,
    }

async def get_images_for_slugs(slugs: list[str]) -> dict:
    if not slugs:
        return {}
    collection = _get_collection()
    cursor = collection.find(
        {"slug": {"$in": slugs}},
        {"slug": 1, "image_url": 1}
    )
    result = {}
    async for doc in cursor:
        result[doc["slug"]] = doc.get("image_url")
    return result