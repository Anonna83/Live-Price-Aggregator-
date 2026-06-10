# Import phone data from Kaggle CSV to MongoDB

import asyncio
import pandas as pd
import re
from db.mongodb import connect, disconnect, _get_collection
from db.schemas import create_phone_document

# Popular brands in Bangladesh
BD_POPULAR_BRANDS = [
    "Samsung", "Apple", "Xiaomi", "Realme", "OnePlus",
    "Vivo", "Oppo", "Poco", "Infinix", "Tecno",
    "Motorola", "Nokia", "Honor", "Huawei", "Google",
    "Asus", "Sony", "Lenovo", "Meizu", "iQOO"
]


def make_slug(brand: str, model: str) -> str:
    text = f"{brand}-{model}".lower()
    text = re.sub(r'[^a-z0-9]+', '-', text)
    return text.strip('-')


def safe_int(value, default=0) -> int:
    try:
        if pd.isna(value):
            return default
        return int(float(value))
    except:
        return default


def safe_str(value, default="N/A") -> str:
    try:
        if pd.isna(value):
            return default
        return str(value).strip()
    except:
        return default


def usd_to_bdt(usd: float) -> int:
    """USD → BDT (approximate rate)"""
    try:
        if pd.isna(usd):
            return 0
        return int(float(usd) * 110)
    except:
        return 0


def build_display(row) -> str:
    size = safe_str(row.get('Display Size (inches)'))
    dtype = safe_str(row.get('Display_Type'))
    px_x = safe_int(row.get('Pixels_X'))
    px_y = safe_int(row.get('Pixels_Y'))

    parts = []
    if size != "N/A":
        parts.append(f"{size} inch")
    if dtype != "N/A":
        parts.append(dtype)
    if px_x and px_y:
        parts.append(f"{px_x}x{px_y}")

    return ", ".join(parts) if parts else "N/A"


def build_dimensions(row) -> str:
    h = safe_str(row.get('Height (mm)'))
    w = safe_str(row.get('Width (mm)'))
    t = safe_str(row.get('Thickness (mm)'))

    if h != "N/A" and w != "N/A" and t != "N/A":
        return f"{h} x {w} x {t} mm"
    return "N/A"


def build_connectivity(row) -> str:
    parts = []
    bt = safe_str(row.get('Comms_Bluetooth'))
    nfc = safe_str(row.get('Comms_NFC'))
    jack = safe_str(row.get('Sound_3.5mm jack'))

    if bt != "N/A":
        parts.append(f"Bluetooth {bt}")
    if nfc not in ["N/A", "No", "0"]:
        parts.append("NFC")
    if jack not in ["N/A", "No", "0"]:
        parts.append("3.5mm jack")

    return ", ".join(parts) if parts else "N/A"


async def main():
    await connect()
    collection = _get_collection()

    # Read CSV
    df = pd.read_csv('phone_specs.csv')
    print(f"📊 Total rows in CSV: {len(df)}")

    # Filter by popular brands
    df['Brand'] = df['Brand'].str.strip()
    df_filtered = df[df['Brand'].isin(BD_POPULAR_BRANDS)]
    print(f"📊 After brand filter: {len(df_filtered)} phones")

    # Check existing slugs in DB to avoid duplicates
    existing = await collection.distinct("slug")
    existing_set = set(existing)
    print(f"📊 Already in DB: {len(existing_set)}")

    inserted = 0
    skipped = 0
    errors = 0

    for _, row in df_filtered.iterrows():
        brand = safe_str(row.get('Brand'))
        model = safe_str(row.get('Model'))

        if brand == "N/A" or model == "N/A":
            skipped += 1
            continue

        slug = make_slug(brand, model)

        # Check if already exists
        if slug in existing_set:
            skipped += 1
            continue

        try:
            doc = create_phone_document(
                slug=slug,
                brand=brand,
                model=model,
                display=build_display(row),
                processor="N/A",  
                ram_gb=safe_int(row.get('RAM (GB)')),
                storage_options=[128],  
                rear_camera=f"{safe_int(row.get('Main Camera_Single (MP)'))}MP",
                front_camera=f"{safe_int(row.get('Selfie camera_Single (MP)'))}MP",
                battery_mah=safe_int(row.get('Battery_Capacity (mAh)')),
                os="N/A",  
                connectivity=build_connectivity(row),
                dimensions=build_dimensions(row),
                weight_grams=safe_int(row.get('Body_Weight (g)')),
                launch_price_bdt=usd_to_bdt(row.get('Price in USD')),
                release_year=safe_int(row.get('Launch Expected Year'), 2020),
                image_url=""
            )

            await collection.insert_one(doc)
            existing_set.add(slug)
            inserted += 1

            if inserted % 50 == 0:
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