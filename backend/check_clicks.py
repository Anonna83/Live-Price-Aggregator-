import asyncio
import asyncpg
import os
from dotenv import load_dotenv

load_dotenv()

async def main():
    conn = await asyncpg.connect(os.getenv("POSTGRES_URL"))
    rows = await conn.fetch("SELECT * FROM click_events ORDER BY created_at DESC LIMIT 5")
    if rows:
        for r in rows:
            print(dict(r))
    else:
        print("click_events table EMPTY — কোনো row নেই")
    await conn.close()

asyncio.run(main())