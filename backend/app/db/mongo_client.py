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
    await collection.create_index([("device_type", 1)])
    await collection.create_index([("release_year", -1)])
    await collection.create_index([("refresh_rate_hz", 1)])
    await collection.create_index([("status", 1)])

    print("All indexes created")

async def disconnect():
    global _client
    if _client:
        _client.close()
        print("MongoDB disconnected")

def _get_collection():
    if _client is None:
        raise RuntimeError("Call connect() first.")
    db_name = os.getenv("MONGODB_DB_NAME", "bd_tech_aggregator")
    return _client[db_name]["phone_specs_2"]

# ─────────────────────────────────────────────
# Basic CRUD
# ─────────────────────────────────────────────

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

# ─────────────────────────────────────────────
# Price helpers
# ─────────────────────────────────────────────

def get_effective_price(phone: dict) -> int | None:
    if not phone:
        return None
    return phone.get("last_known_price") or phone.get("launch_price_bdt")

# ─────────────────────────────────────────────
# Frontend formatting  (updated for new schema)
# ─────────────────────────────────────────────

def _na(value) -> str:
    """Return value as string, or 'N/A' if falsy/empty."""
    if value is None or value == "" or value == "N/A":
        return "N/A"
    return str(value)

def format_phone_specs_for_frontend(phone: dict) -> dict:
    if not phone:
        return {}

    # ── Chipset / Processor ──────────────────
    # New schema has chipset + cpu; old schema had processor
    chipset = phone.get("chipset")
    cpu     = phone.get("cpu")
    processor_old = phone.get("processor")

    if chipset and chipset != "N/A":
        processor_display = chipset
        if cpu and cpu != "N/A":
            processor_display += f" ({cpu})"
    elif processor_old and processor_old != "N/A":
        processor_display = processor_old
    else:
        processor_display = "Specification Not Available"

    # ── RAM ─────────────────────────────────
    ram_gb = phone.get("ram_gb")
    ram_type = phone.get("ram_type")
    if ram_gb:
        ram_display = f"{ram_gb}GB"
        if ram_type and ram_type != "N/A":
            ram_display += f" {ram_type}"
    else:
        ram_display = "N/A"

    # ── Storage ─────────────────────────────
    # New schema: internal_storage_gb  |  Old schema: storage_options
    storage_list = phone.get("internal_storage_gb") or phone.get("storage_options", [])
    if storage_list and isinstance(storage_list, list):
        storage_display = " / ".join([
            f"{s}GB" if s < 1024 else f"{s // 1024}TB"
            for s in storage_list
        ])
    else:
        storage_display = "N/A"

    # ── Display ──────────────────────────────
    # New schema has granular fields; old had a single 'display' string
    display_type  = phone.get("display_type")
    screen_size   = phone.get("screen_size_raw") or phone.get("screen_size_inches")
    resolution    = phone.get("resolution")
    refresh_rate  = phone.get("refresh_rate_hz")
    display_old   = phone.get("display")

    if display_type and display_type != "N/A":
        display_parts = [str(screen_size), display_type]
        if resolution and resolution != "N/A":
            display_parts.append(resolution)
        if refresh_rate and str(refresh_rate) != "N/A":
            display_parts.append(f"{refresh_rate}Hz")
        display_display = ", ".join([p for p in display_parts if p and p != "N/A"])
    elif display_old and display_old != "N/A":
        display_display = display_old
    else:
        display_display = "N/A"

    # ── Camera ───────────────────────────────
    rear_cam  = _na(phone.get("rear_camera"))
    front_cam = _na(phone.get("front_camera"))
    rear_video = phone.get("rear_camera_video")
    camera_display = f"Main: {rear_cam} | Selfie: {front_cam}"
    if rear_video and rear_video != "N/A":
        fps = phone.get("rear_camera_video_fps", "")
        video_str = rear_video
        if fps and fps != "N/A":
            video_str += f" @ {fps}"
        camera_display += f" | Video: {video_str}"

    # ── Battery ──────────────────────────────
    battery_mah  = phone.get("battery_mah")
    battery_type = phone.get("battery_type")
    quick_charge = phone.get("quick_charging")
    os_info      = phone.get("os")

    if battery_mah:
        battery_display = f"{battery_mah} mAh"
        if battery_type and battery_type != "N/A":
            battery_display += f", {battery_type}"
        if quick_charge and quick_charge != "N/A":
            battery_display += f", {quick_charge} Fast Charging"
        if os_info and os_info != "N/A":
            battery_display += f" ({os_info})"
    else:
        battery_display = "N/A"

    # ── Connectivity ─────────────────────────
    network   = _na(phone.get("network") or phone.get("connectivity"))
    wlan      = _na(phone.get("wlan"))
    bluetooth = _na(phone.get("bluetooth"))
    nfc       = phone.get("nfc")
    nfc_display = "Yes" if nfc and nfc not in ("N/A", None, "") else "No"

    connectivity_display = network
    if wlan != "N/A":
        connectivity_display += f" | Wi-Fi: {wlan}"
    if bluetooth != "N/A":
        connectivity_display += f" | BT: {bluetooth}"
    connectivity_display += f" | NFC: {nfc_display}"

    # ── Build & Design ───────────────────────
    colors    = _na(phone.get("colors"))
    ip_rating = _na(phone.get("ip_rating"))
    waterproof = _na(phone.get("waterproof"))
    weight    = phone.get("weight_grams")

    build_parts = []
    if colors != "N/A":
        build_parts.append(f"Colors: {colors}")
    if ip_rating != "N/A":
        build_parts.append(f"IP: {ip_rating}")
    elif waterproof != "N/A":
        build_parts.append(waterproof)
    if weight:
        build_parts.append(f"{weight}g")
    build_display = " | ".join(build_parts) if build_parts else "N/A"

    # ── Security ─────────────────────────────
    fp_sensor   = phone.get("fingerprint_sensor")
    fp_position = _na(phone.get("fingerprint_position"))
    face_unlock = phone.get("face_unlock")

    security_parts = []
    if fp_sensor and fp_sensor not in ("N/A", None, ""):
        fp_str = "Fingerprint"
        if fp_position != "N/A":
            fp_str += f" ({fp_position})"
        security_parts.append(fp_str)
    if face_unlock and face_unlock not in ("N/A", None, ""):
        security_parts.append("Face Unlock")
    security_display = " | ".join(security_parts) if security_parts else "N/A"

    # ── OS ───────────────────────────────────
    os_name    = _na(phone.get("os_name"))
    os_version = _na(phone.get("os_version"))
    if os_name != "N/A":
        os_display = os_name
        if os_version != "N/A":
            os_display += f" {os_version}"
    else:
        os_display = _na(phone.get("os"))

    return {
        "processor":     processor_display,
        "ram":           ram_display,
        "storage":       storage_display,
        "display":       display_display,
        "camera":        camera_display,
        "battery":       battery_display,
        "connectivity":  connectivity_display,
        "build":         build_display,
        "security":      security_display,
        "os":            os_display,
        "dimensions":    _na(phone.get("dimensions")),
        "audio_jack":    _na(phone.get("audio_jack")),
        "usb_type":      _na(phone.get("usb_type")),
        "sensors":       _na(phone.get("sensors")),
        "image_url":     phone.get("image_url") or None,
    }

# ─────────────────────────────────────────────
# Query functions
# ─────────────────────────────────────────────

async def get_budget_phones(max_price: int, limit: int = 20) -> list:
    collection = _get_collection()
    pipeline = [
        {"$addFields": {
            "effective_price": {"$ifNull": ["$last_known_price", "$launch_price_bdt"]}
        }},
        {"$match": {"effective_price": {"$gt": 0, "$lte": max_price}}},
        {"$sort": {"effective_price": 1}},
        {"$limit": limit}
    ]
    results = []
    async for doc in collection.aggregate(pipeline):
        results.append({
            "slug":              doc.get("slug"),
            "brand":             doc.get("brand"),
            "model":             doc.get("model"),
            "image_url":         doc.get("image_url"),
            "launch_price_bdt":  doc.get("launch_price_bdt"),
            "last_known_price":  doc.get("last_known_price"),
            "price_bdt":         doc.get("effective_price"),
            "device_type":       doc.get("device_type"),
            "status":            doc.get("status"),
        })
    return results

async def get_brands() -> list:
    collection = _get_collection()
    pipeline = [
        {"$match": {"brand": {"$nin": [None, ""]}}},
        {"$group": {
            "_id":   {"$toLower": "$brand"},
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
            "_id":   {"$toLower": "$series"},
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

async def get_products_filtered(
    brand: str = None,
    min_price: int = None,
    max_price: int = None,
    device_type: str = None,
    status: str = None,
    min_refresh_rate: int = None,
    min_ram_gb: int = None,
    has_nfc: bool = None,
    os_name: str = None,
    limit: int = 20,
    page: int = 1
) -> list:
    collection = _get_collection()
    pipeline = []

    match_stage = {}

    if brand:
        brand_list = [b.strip() for b in brand.split(",")]
        match_stage["brand"] = {"$in": brand_list} if len(brand_list) > 1 else brand_list[0]

    if device_type:
        match_stage["device_type"] = {"$regex": device_type, "$options": "i"}

    if status:
        match_stage["status"] = {"$regex": status, "$options": "i"}

    if min_ram_gb is not None:
        match_stage["ram_gb"] = {"$gte": min_ram_gb}

    if min_refresh_rate is not None:
        match_stage["refresh_rate_hz"] = {"$gte": min_refresh_rate}

    if has_nfc is True:
        match_stage["nfc"] = {"$nin": [None, "", "N/A"]}
    elif has_nfc is False:
        match_stage["$or"] = [{"nfc": None}, {"nfc": ""}, {"nfc": "N/A"}]

    if os_name:
        match_stage["os_name"] = {"$regex": os_name, "$options": "i"}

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
    pipeline.extend([
        {"$sort": {"effective_price": 1}},
        {"$skip": skip},
        {"$limit": limit},
    ])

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
        {"slug": 1, "brand": 1, "model": 1, "image_url": 1, "device_type": 1, "status": 1}
    ).limit(limit)

    results = []
    async for doc in cursor:
        results.append({
            "slug":        doc.get("slug"),
            "brand":       doc.get("brand"),
            "model":       doc.get("model"),
            "image_url":   doc.get("image_url"),
            "device_type": doc.get("device_type"),
            "status":      doc.get("status"),
        })
    return results

async def get_population_stats() -> dict:
    collection = _get_collection()
    total     = await collection.count_documents({})
    seeded    = await collection.count_documents({"launch_price_bdt": {"$gt": 0}})
    scraped   = await collection.count_documents({"last_known_price": {"$gt": 0}})
    has_image = await collection.count_documents({"image_url": {"$nin": [None, ""]}})
    has_chipset = await collection.count_documents({"chipset": {"$nin": [None, "", "N/A"]}})
    smartphones = await collection.count_documents({"device_type": "Smartphone"})
    available = await collection.count_documents({"status": "Available"})
    return {
        "total_phones":                   total,
        "manually_seeded_launch_price":   seeded,
        "scraper_populated_last_known_price": scraped,
        "still_unpopulated":              total - seeded,
        "phones_with_image_url":          has_image,
        "phones_with_chipset_data":       has_chipset,
        "smartphones":                    smartphones,
        "available_devices":              available,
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

# ─────────────────────────────────────────────
# New helpers for new schema fields
# ─────────────────────────────────────────────

async def get_devices_by_type(device_type: str, limit: int = 20) -> list:
    """Filter by device_type e.g. 'Smartphone', 'FeaturePhone'."""
    collection = _get_collection()
    cursor = collection.find(
        {"device_type": {"$regex": device_type, "$options": "i"}},
        {"slug": 1, "brand": 1, "model": 1, "image_url": 1,
         "launch_price_bdt": 1, "last_known_price": 1, "status": 1}
    ).limit(limit)
    results = []
    async for doc in cursor:
        doc["_id"] = str(doc["_id"])
        results.append(doc)
    return results

async def get_available_phones(limit: int = 20, page: int = 1) -> list:
    """Return only phones with status = Available."""
    return await get_products_filtered(status="Available", limit=limit, page=page)

async def get_phones_by_chipset(chipset_query: str, limit: int = 20) -> list:
    """Search by chipset keyword e.g. 'Snapdragon', 'Dimensity', 'Helio'."""
    collection = _get_collection()
    cursor = collection.find(
        {"chipset": {"$regex": re.escape(chipset_query), "$options": "i"}},
        {"slug": 1, "brand": 1, "model": 1, "chipset": 1,
         "cpu": 1, "gpu": 1, "image_url": 1}
    ).limit(limit)
    results = []
    async for doc in cursor:
        doc["_id"] = str(doc["_id"])
        results.append(doc)
    return results

async def get_phones_by_os(os_name: str, limit: int = 20) -> list:
    """Filter by OS name e.g. 'Android', 'FeaturePhone'."""
    return await get_products_filtered(os_name=os_name, limit=limit)

async def get_high_refresh_rate_phones(min_hz: int = 90, limit: int = 20) -> list:
    """Return phones with refresh rate >= min_hz."""
    return await get_products_filtered(min_refresh_rate=min_hz, limit=limit)