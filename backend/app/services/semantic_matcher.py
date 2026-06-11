from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

# Model একবার load হবে, বারবার না
_model = None

def get_model() -> SentenceTransformer:
    global _model
    if _model is None:
        print("[SemanticMatcher] Loading model...")
        _model = SentenceTransformer("paraphrase-MiniLM-L6-v2")
        print("[SemanticMatcher] Model loaded!")
    return _model

def semantic_score(query: str, title: str) -> float:
    model = get_model()
    embeddings = model.encode([query, title])
    score = cosine_similarity([embeddings[0]], [embeddings[1]])[0][0]
    return float(score * 100)  # 0-100 scale এ convert