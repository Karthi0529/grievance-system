"""
AI Service for:
1. Duplicate Grievance Detection (using TF-IDF cosine similarity)
2. Urgency/Priority Detection (rule-based + keyword scoring)
3. AI Summary Generation
"""

import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np


# Urgency keywords with weights
URGENT_KEYWORDS = {
    # Critical - weight 10
    'harassment': 10, 'abuse': 10, 'violence': 10, 'threat': 10,
    'discrimination': 10, 'assault': 10, 'unsafe': 9, 'danger': 9,
    'emergency': 10, 'accident': 9, 'injury': 9, 'medical': 8,

    # High urgency - weight 7
    'urgent': 7, 'immediate': 7, 'critical': 7, 'serious': 6,
    'severe': 6, 'exam': 6, 'result': 5, 'certificate': 5,
    'scholarship': 6, 'deadline': 6, 'failure': 5, 'arrear': 5,

    # Medium urgency - weight 3
    'problem': 3, 'issue': 3, 'broken': 3, 'not working': 3,
    'dirty': 3, 'smell': 3, 'water': 3, 'electricity': 4,
    'wifi': 3, 'internet': 3, 'food': 3, 'canteen': 3,

    # Low urgency - weight 1
    'suggestion': 1, 'improve': 1, 'request': 1, 'kindly': 1
}

CATEGORY_URGENCY = {
    'Academic': 6,
    'Infrastructure': 4,
    'Faculty': 5,
    'Hostel': 5,
    'Library': 3,
    'Transport': 4,
    'Administration': 5,
    'Others': 2
}


def calculate_urgency_score(title: str, description: str, category: str = '') -> dict:
    """
    Calculate urgency score (0-100) and determine priority.
    Returns: {'score': float, 'priority': str, 'reasoning': str}
    """
    text = f"{title} {description}".lower()
    score = 0
    matched_keywords = []

    # Keyword matching
    for keyword, weight in URGENT_KEYWORDS.items():
        if keyword in text:
            score += weight
            matched_keywords.append(keyword)

    # Category base score
    cat_score = CATEGORY_URGENCY.get(category, 2)
    score += cat_score

    # Exclamation marks and caps indicate urgency
    exclamations = text.count('!')
    score += min(exclamations * 2, 6)

    # Normalize to 0-100
    score = min(score * 2.5, 100)

    priority = 'High' if score >= 40 else 'Normal'

    reasoning = f"Urgency score: {score:.1f}/100. "
    if matched_keywords:
        reasoning += f"Keywords detected: {', '.join(matched_keywords[:5])}. "
    reasoning += f"Category '{category}' has base urgency level {cat_score}."

    return {
        'score': round(score, 2),
        'priority': priority,
        'reasoning': reasoning
    }


def detect_duplicates(new_title: str, new_description: str, existing_grievances: list) -> dict:
    """
    Detect if a grievance is similar to existing ones.
    existing_grievances: list of dicts with 'id', 'title', 'description'
    Returns: {'is_duplicate': bool, 'duplicate_of': int|None, 'similarity_score': float}
    """
    if not existing_grievances:
        return {'is_duplicate': False, 'duplicate_of': None, 'similarity_score': 0.0}

    new_text = f"{new_title} {new_description}"
    existing_texts = [f"{g['title']} {g['description']}" for g in existing_grievances]
    existing_ids = [g['id'] for g in existing_grievances]

    all_texts = [new_text] + existing_texts

    try:
        vectorizer = TfidfVectorizer(stop_words='english', ngram_range=(1, 2))
        tfidf_matrix = vectorizer.fit_transform(all_texts)
        similarities = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:]).flatten()

        max_similarity = float(np.max(similarities))
        max_idx = int(np.argmax(similarities))

        # Threshold: 65% similarity = duplicate
        if max_similarity >= 0.65:
            return {
                'is_duplicate': True,
                'duplicate_of': existing_ids[max_idx],
                'similarity_score': round(max_similarity * 100, 2)
            }

    except Exception as e:
        print(f"Duplicate detection error: {e}")

    return {'is_duplicate': False, 'duplicate_of': None, 'similarity_score': 0.0}


def generate_summary(title: str, description: str) -> str:
    """
    Generate a brief AI summary of the grievance.
    (Rule-based extraction - replace with LLM call if API key available)
    """
    # Extract first 2 meaningful sentences
    sentences = re.split(r'[.!?]+', description.strip())
    sentences = [s.strip() for s in sentences if len(s.strip()) > 20]

    if sentences:
        summary = f"Student raises concern about '{title}'. "
        summary += sentences[0][:200]
        if len(sentences) > 1:
            summary += ". " + sentences[1][:100]
    else:
        summary = f"Grievance regarding: {title}. {description[:200]}..."

    return summary


def analyze_grievance(title: str, description: str, category: str, existing_grievances: list = None) -> dict:
    """
    Full AI analysis of a grievance submission.
    """
    urgency = calculate_urgency_score(title, description, category)
    duplicate_info = detect_duplicates(title, description, existing_grievances or [])
    summary = generate_summary(title, description)

    return {
        'priority': urgency['priority'],
        'ai_urgency_score': urgency['score'],
        'ai_reasoning': urgency['reasoning'],
        'ai_summary': summary,
        'is_duplicate': duplicate_info['is_duplicate'],
        'duplicate_of': duplicate_info['duplicate_of'],
        'similarity_score': duplicate_info['similarity_score']
    }
