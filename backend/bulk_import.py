# backend/bulk_import.py
import asyncio
from app.db.mongodb import connect, disconnect, _get_collection
from app.db.schemas import create_phone_document
from seed_data import phones


async def main():
    await connect()
    collection = _get_collection()

    inserted = 0
    skipped = 0

    for phone in phones:
        existing = await collection.find_one({"slug": phone["slug"]})
        if existing:
            if existing.get("launch_price_bdt", 0) == 0 and phone.get("launch_price_bdt", 0) > 0:
                await collection.update_one(
                    {"slug": phone["slug"]},
                    {"$set": {"launch_price_bdt": phone["launch_price_bdt"]}}
                )
                print(f"💰 Updated price: {phone['slug']} → ৳{phone['launch_price_bdt']}")
                inserted += 1
            else:
                skipped += 1
            continue
        
        await collection.insert_one(phone)
        inserted += 1

    total = await collection.count_documents({})
    price_count = await collection.count_documents({"launch_price_bdt": {"$gt": 0}})
    print(f"✅ Inserted/Updated: {inserted}")
    print(f"⏭️  Skipped: {skipped}")
    print(f"📦 Total in database: {total}")
    print(f"💰 Phones with price: {price_count}")

    await disconnect()


asyncio.run(main())