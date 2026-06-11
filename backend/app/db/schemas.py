# backend/db/schemas.py

"""
Phone specs schema definition.
"""

from datetime import datetime, timezone


def create_phone_document(
    slug: str,
    brand: str,
    model: str,
    display: str,
    processor: str,
    ram_gb: int,
    storage_options: list,
    rear_camera: str,
    front_camera: str,
    battery_mah: int,
    os: str,
    connectivity: str,
    dimensions: str,
    weight_grams: int,
    launch_price_bdt: int,
    release_year: int,
    image_url: str = ""
) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    
    return {
        "slug": slug,
        "brand": brand,
        "model": model,
        "display": display,
        "processor": processor,
        "ram_gb": ram_gb,
        "storage_options": storage_options,   # e.g. [256, 512, 1024]
        "rear_camera": rear_camera,
        "front_camera": front_camera,
        "battery_mah": battery_mah,
        "os": os,
        "connectivity": connectivity,
        "dimensions": dimensions,
        "weight_grams": weight_grams,
        "launch_price_bdt": launch_price_bdt,
        "release_year": release_year,
        "image_url": image_url,
        "created_at": now,
        "updated_at": now
    }