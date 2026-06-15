# Live-Price-Aggregator-/backend/add_price_index.py
import asyncio
from app.db.mongodb import connect, disconnect, _get_collection

async def main():
    await connect()
    collection = _get_collection()
    
    # Create an index on the launch_price_bdt field for faster queries
    await collection.create_index("launch_price_bdt")
    print("✅ Price index created")
    
    budget_phones = await collection.count_documents({
        "launch_price_bdt": {"$lte": 30000, "$gt": 0}
    })
    print(f"✅ Phones under 30,000: {budget_phones}")
    
    mid_phones = await collection.count_documents({
        "launch_price_bdt": {"$lte": 50000, "$gt": 0}
    })
    print(f"✅ Phones under 50,000: {mid_phones}")
    
    await disconnect()

asyncio.run(main())