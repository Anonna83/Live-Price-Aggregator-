# app/services/fuzzy_matcher.py

def normalize(query: str) -> str:
    # আপাতত সার্চ কুয়েরি ক্লিন করার জন্য এটি ব্যবহার করছি
    return query.strip().lower()