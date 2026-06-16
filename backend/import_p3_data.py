# backend/import_p3_data.py
import asyncio
import json
from app.db.mongodb import connect, disconnect, _get_collection

async def main():
    await connect()
    collection = _get_collection()

    with open(r"C:\Users\yoga\Desktop\Live-Price-Aggregator-\backend\data\phone_specs.json", "r", encoding="utf-8") as f:
        phones = json.load(f)

    print(f"📊 Total in JSON: {len(phones)}")

    # Existing slugs
    existing = set(await collection.distinct("slug"))
    print(f"📊 Already in DB: {len(existing)}")

    inserted = 0
    skipped = 0
    errors = 0

    for phone in phones:
        slug = phone.get("slug")
        if not slug:
            skipped += 1
            continue

        if slug in existing:
            skipped += 1
            continue

        try:
            await collection.insert_one(phone)
            existing.add(slug)
            inserted += 1
            if inserted % 100 == 0:
                print(f"  ✅ Inserted {inserted} so far...")
        except Exception as e:
            if "duplicate" in str(e).lower():
                skipped += 1
            else:
                errors += 1

    total = await collection.count_documents({})
    print(f"\n{'='*50}")
    print(f"✅ Newly inserted : {inserted}")
    print(f"⏭️  Skipped        : {skipped}")
    print(f"❌ Errors         : {errors}")
    print(f"📦 Total in DB    : {total}")
    print(f"{'='*50}")

    await disconnect()

asyncio.run(main())