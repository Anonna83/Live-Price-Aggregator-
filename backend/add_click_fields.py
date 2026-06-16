# backend/add_click_fields.py
import asyncio
import asyncpg
import os
from dotenv import load_dotenv

load_dotenv()

async def main():
    conn = await asyncpg.connect(os.getenv("POSTGRES_URL"))
    
    await conn.execute("""
        ALTER TABLE click_logs 
        ADD COLUMN IF NOT EXISTS slug VARCHAR(200)
    """)
    print("✅ slug field added")
    
    await conn.execute("""
        ALTER TABLE click_logs 
        ADD COLUMN IF NOT EXISTS source VARCHAR(20) DEFAULT 'search'
    """)
    print("✅ source field added (search/compare/popular)")
    
    cols = await conn.fetch("""
        SELECT column_name, data_type 
        FROM information_schema.columns 
        WHERE table_name = 'click_logs'
        ORDER BY ordinal_position
    """)
    print("\n📋 Updated click_logs schema:")
    for col in cols:
        print(f"   {col['column_name']} — {col['data_type']}")
    
    await conn.close()
    print("\n✅ Migration complete!")

asyncio.run(main())