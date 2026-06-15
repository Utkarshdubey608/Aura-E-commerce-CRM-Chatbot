import json
import re
import logging


# Global variables for initialization status
firebase_initialized = False
gemini_initialized = False
gemini = None



logger = logging.getLogger(__name__)




def get_product_rating(product):
    """Calculate average rating from reviews"""
    
    reviews = product.get("reviews", [])
    if not reviews:
        return 0
    
    total_rating = sum(review.get("rating", 0) for review in reviews)
    return round(total_rating / len(reviews), 1)

def safe_json_parse(text):
    """Safely parse JSON from Gemini response, handling markdown formatting"""
    
    try:
        # Remove markdown code blocks if present
        text = re.sub(r'```json\s*', '', text)
        text = re.sub(r'```\s*$', '', text)
        text = text.strip()
        
        # Try to parse as JSON
        return json.loads(text)
    except json.JSONDecodeError as e:
        logger.error(f"JSON parsing failed: {e}")
        # Fallback: try to extract JSON-like structure
        return extract_json_fallback(text)



def extract_json_fallback(text):
    """IMPROVED: Fallback method to extract structured data from text with better price range handling"""
    
    text_lower = text.lower()
    # Default recommendation intent result
    result = {
        "intent": "recommend_product",
        "category": "Laptop",
        "product_names": [],
        "filters": {}
    }

    # Extract intent
    if "compare" in text_lower:
        result["intent"] = "compare_products"
    elif "price" in text_lower or "history" in text_lower:
        result["intent"] = "price_analysis"
    elif "review" in text_lower:
        result["intent"] = "summarize_reviews"

    # Extract category
    categories = ["laptop", "mobile", "tv", "earphones", "harddrive", "watch"]
    for cat in categories:
        if cat in text_lower:
            result["category"] = cat.capitalize()
            break

    # Extract price range
    price_range_patterns = [
        r'between\s+(\d+)k?\s+and\s+(\d+)k?',
        r'from\s+(\d+)k?\s+to\s+(\d+)k?',
        r'(\d+)k?\s+to\s+(\d+)k?',
        r'(\d+)k?\s*-\s*(\d+)k?'
    ]
    for pattern in price_range_patterns:
        match = re.search(pattern, text_lower)
        if match:
            min_price = int(match.group(1))
            max_price = int(match.group(2))
            if 'k' in match.group(0):
                min_price *= 1000
                max_price *= 1000
            result["filters"]["price"] = {"min": min_price, "max": max_price}
            break

    # Single budget constraint
    if "price" not in result["filters"]:
        budget_match = re.search(r'(?:under|below|within)\s+(\d+)\s*(?:lakh|lakhs?)', text_lower)
        if budget_match:
            budget = int(budget_match.group(1)) * 100000
            result["filters"]["price"] = {"max": budget}
        else:
            budget_match = re.search(r'(?:under|below|within)\s+(\d+)\s*(?:k|thousand)', text_lower)
            if budget_match:
                budget = int(budget_match.group(1)) * 1000
                result["filters"]["price"] = {"max": budget}

    # Feature extraction
    feature_keywords = {
        'laptop': ['ssd', 'hdd', 'i5', 'i7', 'ryzen', 'gaming', 'business', 'lightweight', 'touchscreen'],
        'mobile': ['5g', '4g', 'camera', 'battery', 'fast charging', 'wireless charging', 'dual sim'],
        'earphones': ['noise cancelling', 'wireless', 'bluetooth', 'anc', 'true wireless', 'tws', 'wired'],
        'tv': ['4k', '8k', 'smart tv', 'android tv', 'hdr', 'oled', 'qled', 'led'],
        'watch': ['smartwatch', 'fitness', 'gps', 'heart rate', 'waterproof', 'bluetooth'],
        'harddrive': ['ssd', 'hdd', 'external', 'internal', 'portable', 'nvme', 'sata']
    }
    category_lower = result["category"].lower()
    if category_lower in feature_keywords:
        found_features = [f for f in feature_keywords[category_lower] if f in text_lower]
        if found_features:
            result["filters"]["features"] = found_features

    # Sorting detection
    if any(kw in text_lower for kw in ["most expensive", "highest price", "costliest", "premium", "luxury", "top end", "flagship"]):
        result["filters"]["sort_by_price"] = "highest"
    elif any(kw in text_lower for kw in ["cheapest", "lowest price", "budget", "affordable", "cheap", "value for money", "economical"]):
        result["filters"]["sort_by_price"] = "lowest"
    elif any(kw in text_lower for kw in ["top", "best", "recommended"]):
        result["filters"]["sort_by_rating"] = True

    return result



