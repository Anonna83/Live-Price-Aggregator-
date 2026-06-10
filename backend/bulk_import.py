import asyncio
from db.mongodb import connect, disconnect, _get_collection
from db.schemas import create_phone_document
from seed_data import phones


async def main():
    await connect()
    collection = _get_collection()

    inserted = 0
    skipped = 0

    for phone in phones:
        existing = await collection.find_one({"slug": phone["slug"]})
        if existing:
            skipped += 1
            continue
        await collection.insert_one(phone)
        inserted += 1

    total = await collection.count_documents({})
    print(f"✅ Inserted: {inserted}")
    print(f"⏭️  Skipped: {skipped}")
    print(f"📦 Total in database: {total}")

    await disconnect()


asyncio.run(main())