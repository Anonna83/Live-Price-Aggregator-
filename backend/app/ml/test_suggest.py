import asyncio

from app.db import mongodb
from app.db import postgresql
from app.ml.suggest import get_suggestions

TEST_QUERIES = [
    "iphone 15",       # exact match expected
    "ophone 15",       # typo -> should correct to iphone
    "samsng a15",      # typo -> should correct to samsung
    "xyz nonsense 999",  # no match, no correction -> should fall back
    "",                # empty input -> should return []
]


async def main():
    await mongodb.connect()
    await postgresql.connect()

    try:
        for q in TEST_QUERIES:
            print(f"\n=== Query: '{q}' ===")
            try:
                results = await get_suggestions(q)
                if not results:
                    print("No suggestions returned.")
                else:
                    for r in results:
                        print(r)
            except Exception as e:
                print(f"ERROR while getting suggestions: {e}")
    finally:
        await mongodb.disconnect()
        await postgresql.disconnect()


if __name__ == "__main__":
    asyncio.run(main())