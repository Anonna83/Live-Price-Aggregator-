from rapidfuzz import fuzz
from app.models.schemas import ProductResult
import re

NON_PHONE_KEYWORDS = [
    'case', 'cover', 'protector', 'charger', 'cable', 'adapter',
    'earphone', 'headphone', 'speaker', 'controller', 'gamepad',
    'power bank', 'hub', 'microphone', 'interface', 'stand',
    'holder', 'mount', 'lens', 'tripod', 'keyboard', 'mouse',
    'screen protector', 'tempered glass', 'wallet', 'bag', 'pouch',
    'monitor', 'tv', 'television', 'oven', 'microwave', 'soundbar',
    'subwoofer', 'earbuds', 'toner', 'ddr', 'laptop ram',
    'tablet', 'watch', 'smart watch', 'refrigerator', 'washing machine',
    'air conditioner', 'ac', 'printer', 'router', 'switch', 'buds', 'tab',
]

NOISE_TOKENS = [
    '256gb', '128gb', '512gb', '1tb', '2tb', '64gb',
    '8gb', '12gb', '16gb', '6gb',
    'black', 'white', 'blue', 'silver', 'gold', 'green',
    'purple', 'pink', 'red', 'orange', 'yellow', 'gray', 'grey',
    'official', 'bangladesh', 'titanium', 'bd', 'smartphone',
    'rom', 'ram', '5g', '4g', 'lte', 'new', 'latest', 'original',
    'price', 'buy', 'online', 'shop', 'store', 'dhaka'
]

# ── slug generation এর জন্য আলাদা noise list ──
# এখানে 4g/5g/lte ইচ্ছাকৃতভাবে বাদ দেওয়া হয়নি — MongoDB canonical slug এ
# network-type একটা real variant (যেমন xiaomi-redmi-note-13-4g), noise না।
# matching/scoring এর normalize()/NOISE_TOKENS এ হাত দেওয়া হয়নি, সেটা আলাদা concern।
SLUG_NOISE_TOKENS = [
    'black', 'white', 'blue', 'silver', 'gold', 'green',
    'purple', 'pink', 'red', 'orange', 'yellow', 'gray', 'grey',
    'official', 'bangladesh', 'titanium', 'bd', 'smartphone',
    'rom', 'ram', 'new', 'latest', 'original',
    'price', 'buy', 'online', 'shop', 'store', 'dhaka',
    'in', 'for', 'the', 'with', 'a', 'an', 'of', 'and'
]

SUB_BRAND_MAP = {
    'redmi' : 'xiaomi',
    'galaxy': 'samsung',
    'poco'  : 'xiaomi',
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
    """
    আগে এখানে normalize() রিইউজ করা হতো, যেটা SUB_BRAND_MAP দিয়ে "redmi"কে
    "xiaomi" দিয়ে replace করে দিতো — ফলে slug হতো "xiaomi-13c", কিন্তু MongoDB
    এর canonical slug "xiaomi-redmi-13c" (sub-brand নাম রাখা থাকে)। এই mismatch
    এর কারণে compare/search কখনো price বা image মেলাতে পারতো না।

    এখন বদলে sub-brand কে replace না করে parent brand টা prefix হিসেবে যোগ
    করা হচ্ছে (না থাকলে) — এতে slug সবসময় canonical pattern এর সাথে মেলে,
    title তে "Xiaomi" লেখা থাকুক বা না থাকুক।
    """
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

def filter_results(query: str, results: list[ProductResult]) -> list[ProductResult]:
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
    return confident