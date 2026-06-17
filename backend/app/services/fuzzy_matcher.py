from rapidfuzz import fuzz
from app.models.schemas import ProductResult
from app.db.mongo_client import get_images_for_slugs
import re

NON_PHONE_KEYWORDS = [
    'case', 'cover', 'protector', 'charger', 'cable', 'adapter',
    'earphone', 'headphone', 'speaker', 'controller', 'gamepad',
    'power bank', 'powerbank', 'hub', 'microphone', 'interface', 'stand',
    'holder', 'mount', 'lens', 'tripod', 'keyboard', 'mouse',
    'screen protector', 'tempered glass', 'wallet', 'bag', 'pouch',
    'monitor', 'tv', 'television', 'oven', 'microwave', 'soundbar',
    'subwoofer', 'earbuds', 'toner', 'ddr', 'laptop ram',
    'tablet', 'watch', 'smart watch', 'refrigerator', 'washing machine',
    'air conditioner', 'ac', 'printer', 'router', 'switch', 'buds', 'tab',
    'skin', 'sticker', 'flip cover', 'back cover', 'silicone case',
    'memory card', 'sim tray', 'sim adapter', 'otg', 'pendrive',
    'memory card', 'micro sd', 'usb hub', 'docking station',
    'laptop', 'notebook', 'pc', 'desktop', 'projector', 'drone',
    'gaming console', 'playstation', 'xbox', 'nintendo', 'air fryer',
]

# ── strengthened: storage variant gulo aro comprehensive (digit + unit
# combination, space/no-space, ROM/RAM combined notation jeমন "8/128",
# "8+128" common retailer listing-e dekha jay) ──
NOISE_TOKENS = [
    '32gb', '64gb', '128gb', '256gb', '512gb', '1tb', '2tb',
    '2gb', '3gb', '4gb', '6gb', '8gb', '12gb', '16gb', '18gb', '24gb',
    'black', 'white', 'blue', 'silver', 'gold', 'green',
    'purple', 'pink', 'red', 'orange', 'yellow', 'gray', 'grey',
    'midnight', 'starlight', 'titanium', 'graphite', 'sierra',
    'lavender', 'mint', 'cream', 'jet black', 'phantom black',
    'aurora', 'sunset', 'ocean blue', 'forest green', 'rose gold',
    'champagne', 'bronze', 'copper', 'navy', 'maroon', 'beige',
    'official', 'bangladesh', 'bd', 'smartphone', 'mobile', 'phone',
    'rom', 'ram', '5g', '4g', '3g', 'lte', 'nfc', 'dual sim',
    'new', 'latest', 'original', 'genuine', 'authentic', 'brand new',
    'unlocked', 'global version', 'international version', 'edition',
    'price', 'buy', 'online', 'shop', 'store', 'dhaka', 'bd price',
    'in bd', 'bangladesh price', 'best price', 'lowest price',
    'with warranty', 'warranty', 'official warranty', '1 year warranty',
    'pta approved', 'box pack', 'full box', 'fullbox',
    'fresh stock', 'in stock', 'free delivery', 'free shipping',
    'limited edition', 'special edition', 'exclusive',
]

# ── strengthened: slug-er jonno aro tight, কারণ slug e kono brand/color/
# storage thaka uchit na, kintu connector word ar marketing fluff bad
# dewa jate same phone alada slug na পায় ──
SLUG_NOISE_TOKENS = [
    'black', 'white', 'blue', 'silver', 'gold', 'green',
    'purple', 'pink', 'red', 'orange', 'yellow', 'gray', 'grey',
    'midnight', 'starlight', 'titanium', 'graphite', 'sierra',
    'lavender', 'mint', 'cream', 'aurora', 'sunset', 'rose gold',
    'champagne', 'bronze', 'copper', 'navy', 'maroon', 'beige',
    'official', 'bangladesh', 'bd', 'smartphone', 'mobile', 'phone',
    'rom', 'ram', 'new', 'latest', 'original', 'genuine', 'authentic',
    'unlocked', 'global', 'international', 'edition', 'version',
    'price', 'buy', 'online', 'shop', 'store', 'dhaka',
    'warranty', 'pta', 'approved', 'box', 'pack', 'fullbox', 'full',
    'fresh', 'stock', 'free', 'delivery', 'shipping',
    'limited', 'special', 'exclusive', 'brand',
    'in', 'for', 'the', 'with', 'a', 'an', 'of', 'and', 'on', 'at'
]

# ── strengthened: aro common sub-brand/series codename map kora hoyeche,
# jate ekই phone retailer-bhede vinno naam-e listed thakleo same canonical
# brand-e map hoy (e.g. "Note 13" Xiaomi-r series, "M14" Samsung-er) ──
SUB_BRAND_MAP = {
    'redmi'  : 'xiaomi',
    'poco'   : 'xiaomi',
    'mi'     : 'xiaomi',
    'galaxy' : 'samsung',
    'narzo'  : 'realme',
    'nord'   : 'oppo',
    'reno'   : 'oppo',
    'find'   : 'oppo',
    'magic'  : 'honor',
    'mate'   : 'huawei',
    'nova'   : 'huawei',
    'p series': 'huawei',
    'rog'    : 'asus',
    'zenfone': 'asus',
    'iqoo'   : 'vivo',
    'y series': 'vivo',
    'v series': 'vivo',
    'edge'   : 'motorola',
    'moto'   : 'motorola',
    'razr'   : 'motorola',
    'pixel'  : 'google',
    'iphone' : 'apple',
    'ipad'   : 'apple',
}

def is_phone(title: str) -> bool:
    title_lower = title.lower()
    for kw in NON_PHONE_KEYWORDS:
        if kw in title_lower:
            return False
    return True

def normalize(text: str) -> str:
    text = text.lower()
    text = re.sub(r'\d+\s*gb|\d+\s*tb', ' ', text)
    text = re.sub(r'[^\w\s]', ' ', text)
    text = re.sub(r'\s+', ' ', text)

    words = text.strip().split()
    words = [SUB_BRAND_MAP.get(w, w) for w in words]

    seen = set()
    deduped = []
    for w in words:
        if w not in seen:
            deduped.append(w)
            seen.add(w)
    words = deduped

    words = [w for w in words if w not in NOISE_TOKENS]
    return ' '.join(words)

def make_slug(title: str) -> str:
    text = title.lower()
    text = re.sub(r'\d+\s*gb|\d+\s*tb', ' ', text)
    text = re.sub(r'[^\w\s]', ' ', text)
    text = re.sub(r'\s+', ' ', text)
    words = text.strip().split()

    for sub, parent in SUB_BRAND_MAP.items():
        if sub in words and parent not in words:
            words.insert(0, parent)
            break

    seen = set()
    deduped = []
    for w in words:
        if w not in seen:
            deduped.append(w)
            seen.add(w)
    words = deduped

    words = [w for w in words if w not in SLUG_NOISE_TOKENS]
    slug_text = ' '.join(words)
    return re.sub(r'[^a-z0-9]+', '-', slug_text).strip('-')

def extract_model_numbers(text: str) -> set:
    return set(re.findall(r'\b[a-z]?\d+[a-z]?\b', text.lower()))

def tier1_score(query: str, title: str) -> float:
    q = normalize(query)
    t = normalize(title)
    base_score = fuzz.token_set_ratio(q, t)

    query_numbers = extract_model_numbers(query)
    title_numbers = extract_model_numbers(title)

    if query_numbers:
        missing = query_numbers - title_numbers
        penalty = len(missing) / len(query_numbers) * 30
        base_score = max(0, base_score - penalty)

    return base_score

async def filter_results(query: str, results: list[ProductResult]) -> list[ProductResult]:
    confident = []
    ambiguous = []

    for result in results:
        if not is_phone(result.product_title):
            continue

        s = tier1_score(query, result.product_title)

        if s >= 85:
            result.match_score = round(s, 2)
            result.base_model_slug = make_slug(result.product_title)
            confident.append(result)
        elif s >= 70:
            result.match_score = round(s, 2)
            result.base_model_slug = make_slug(result.product_title)
            ambiguous.append(result)

    if ambiguous:
        try:
            from app.services.semantic_matcher import semantic_score
            for result in ambiguous:
                sem_score = semantic_score(query, result.product_title)
                if sem_score >= 65:
                    result.match_score = round(sem_score, 2)
                    confident.append(result)
        except Exception as e:
            print(f"[SemanticMatcher] failed: {e}")

    confident.sort(key=lambda x: x.match_score, reverse=True)

    # ── নতুন: confident result গুলোর base_model_slug দিয়ে MongoDB থেকে
    # canonical phone image batch lookup করে attach করা। scraper-এর raw
    # result-এ কখনো phone-এর নিজের ছবি থাকে না (retailer-এর product photo
    # থাকে), তাই এই lookup ছাড়া image_url সবসময় None থেকে যেত।
    unique_slugs = list({r.base_model_slug for r in confident if r.base_model_slug})
    if unique_slugs:
        try:
            slug_to_image = await get_images_for_slugs(unique_slugs)
            for result in confident:
                if result.base_model_slug:
                    result.image_url = slug_to_image.get(result.base_model_slug)
        except Exception as e:
            print(f"[FuzzyMatcher] image lookup failed: {e}")

    return confident