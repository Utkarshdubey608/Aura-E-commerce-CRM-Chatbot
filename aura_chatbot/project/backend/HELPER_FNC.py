import logging
import firebase_admin
from firebase_admin import credentials, db
import google.generativeai as genai

# Import from utility file
from UTILITY_FNC import *

# Global variables for initialization status
firebase_initialized = False
gemini_initialized = False
gemini = None

logger = logging.getLogger(__name__)

def initialize_gemini_helper(gemini_instance, is_initialized):
    """Initialize Gemini instance in helper module"""
    logger.info("HELPER_FNC module loaded successfully")
    global gemini, gemini_initialized
    gemini = gemini_instance
    gemini_initialized = is_initialized
    logger.info(f"Gemini helper initialized: {gemini_initialized}")


def get_all_products(category):
    """Get all products under a category from Firebase."""
    logger.info("HELPER_FNC module loaded successfully")
    global firebase_initialized
    
    if not firebase_initialized:
        logger.error("Firebase not initialized")
        return {}
    
    try:
        category_lower = category.lower()
        products = db.reference(f"categories/{category_lower}/products").get()
        return products if products else {}
    except Exception as e:
        logger.error(f"Failed to fetch products: {e}")
        return {}

def detect_contextual_intent(user_input, context):
    """Detect various contextual intents with improved priority handling"""
    logger.info("HELPER_FNC module loaded successfully")
    if not context:
        return None
    
    user_lower = user_input.lower()
    
    intent_keywords = {
        'summarize_reviews': ['review', 'feedback', 'rating', 'opinion', 'comments'],
        'price_analysis': ['price', 'cost', 'cheaper', 'expensive', 'history'],
        'compare_products': ['compare', 'comparison', 'vs', 'versus', 'difference'],
        'remind_product': ['remind', 'reminder', 'alert', 'notify']
    }
    
    reference_words = ['that', 'it', 'first', 'top', 'best', 'previous', 'above', 'one']
    
    has_reference = any(r in user_lower for r in reference_words)
    if not has_reference:
        return None
    
    if any(k in user_lower for k in intent_keywords['summarize_reviews']):
        return 'summarize_reviews'
    
    if any(k in user_lower for k in intent_keywords['price_analysis']):
        return 'price_analysis'
    
    if any(k in user_lower for k in intent_keywords['compare_products']):
        return 'compare_products'
    
    if any(k in user_lower for k in intent_keywords['remind_product']):
        return 'remind_product'
    
    return None

def format_lightweight_context(context_list):
    """Format lightweight context for prompt"""
    logger.info("HELPER_FNC module loaded successfully")
    if not context_list:
        return "No previous context"
    
    formatted = []
    for ctx in context_list:
        if ctx.get("category") and ctx.get("products"):
            products_str = ", ".join([p.get("name", "") for p in ctx["products"][:3]])
            formatted.append(f"Previously discussed {ctx['category']}: {products_str}")
    
    return "; ".join(formatted) if formatted else "No relevant previous context"

def extract_lightweight_context(user_query, bot_response, category, intent=None):
    """Extract only essential info for context"""
    logger.info("HELPER_FNC module loaded successfully")
    context_data = {
        "category": category,
        "intent": intent or (bot_response.get("type") if isinstance(bot_response, dict) else None),
        "products": [],
        "query": user_query.lower() 
    }
    
    if isinstance(bot_response, dict):
        if bot_response.get("type") == "recommendations":
            context_data["intent"] = "recommend_product"
            products = bot_response.get("products", [])
            context_data["products"] = [
                {"rank": p.get("rank"), "name": p.get("name")} 
                for p in products[:5]  # Store top 5
            ]
        elif bot_response.get("type") == "comparison":
            context_data["intent"] = "compare_products"
            products = bot_response.get("products", [])
            context_data["products"] = [
                {"name": p.get("name")} for p in products
            ]
    
    return context_data if context_data["products"] or context_data["category"] else None

def generate_llm_conclusion(user_query, bot_response):
    """Generate an intelligent conclusion/interpretation using LLM - FIXED VERSION"""
    logger.info("HELPER_FNC module loaded successfully")
    global gemini_initialized, gemini
    
    logger.info(f"Voice mode - Gemini initialized: {gemini_initialized}")
    logger.info(f"Voice mode - Gemini instance: {gemini is not None}")
    
    if not gemini_initialized or gemini is None:
        logger.warning("Gemini not available for voice mode, returning fallback")
        return generate_fallback_voice_response(user_query, bot_response)
    
    try:
        if isinstance(bot_response, dict):
            response_type = bot_response.get("type", "unknown")
            
            if response_type == "recommendations":
                products_info = []
                for product in bot_response.get("products", [])[:3]:  # Top 3
                    products_info.append(f"{product.get('name')} - ₹{product.get('price', 'N/A')} (Rating: {product.get('rating', 'N/A')}/5)")
                response_summary = f"Recommended products: {'; '.join(products_info)}"
                
            elif response_type == "comparison":
                products = bot_response.get("products", [])
                if len(products) >= 2:
                    response_summary = f"Comparison between {products[0].get('name')} (₹{products[0].get('price', 'N/A')}) and {products[1].get('name')} (₹{products[1].get('price', 'N/A')})"
                else:
                    response_summary = "Product comparison performed"
                    
            elif response_type == "price_analysis":
                product_name = bot_response.get("product_name", "the product")
                current_price = bot_response.get("current_price", "N/A")
                response_summary = f"Price analysis for {product_name}: Current price ₹{current_price}"
                
            elif response_type == "review_summary":
                product_name = bot_response.get("product_name", "the product")
                avg_rating = bot_response.get("average_rating", "N/A")
                total_reviews = bot_response.get("total_reviews", "N/A")
                response_summary = f"Review summary for {product_name}: {avg_rating}/5 stars from {total_reviews} reviews"
            
            elif response_type == "general":
                response_summary = bot_response.get("message", "General conversation")
                
            else:
                response_summary = str(bot_response)
        else:
            response_summary = str(bot_response)

        prompt = f"""You are a helpful shopping assistant speaking to a user in voice mode. Based on the user's query and the response data provided, give a brief, conversational conclusion in 2-3 sentences.

                Make it sound natural for speech - avoid special characters, emojis, and markdown formatting. Focus on:
                - Key takeaways for the user
                - Practical next steps or suggestions  
                - Sound conversational and helpful

                User Query: "{user_query}"
                Response Data: "{response_summary}"

                Provide a friendly, concise voice response (2-3 sentences max, plain text only):
                
                """
        
        response = gemini.generate_content(prompt)
        conclusion = response.text.strip()
        
        # Clean up any remaining markdown or special characters for voice
        conclusion = conclusion.replace("**", "").replace("*", "").replace("#", "").replace("•", "-")
        
        logger.info(f"Generated voice conclusion: {conclusion[:100]}...")
        return conclusion if conclusion else generate_fallback_voice_response(user_query, bot_response)
        
    except Exception as e:
        logger.error(f"LLM conclusion generation failed: {e}")
        return generate_fallback_voice_response(user_query, bot_response)

def generate_fallback_voice_response(user_query, bot_response):
    """Generate a simple fallback response for voice mode when Gemini is unavailable"""
    logger.info("HELPER_FNC module loaded successfully")
    try:
        if isinstance(bot_response, dict):
            response_type = bot_response.get("type", "unknown")
            
            if response_type == "recommendations":
                products = bot_response.get("products", [])
                if products:
                    top_product = products[0]
                    return f"I found {len(products)} options for you. The top recommendation is {top_product.get('name')} priced at {top_product.get('price')} rupees with a {top_product.get('rating')} star rating."
                    
            elif response_type == "comparison":
                products = bot_response.get("products", [])
                if len(products) >= 2:
                    return f"I compared {products[0].get('name')} and {products[1].get('name')} for you. Both have their strengths based on your requirements."
                    
            elif response_type == "price_analysis":
                product_name = bot_response.get("product_name", "the product")
                return f"I analyzed the price history for {product_name}. The current pricing information has been gathered for you."
                
            elif response_type == "review_summary":
                product_name = bot_response.get("product_name", "the product")
                return f"I summarized the reviews for {product_name} based on customer feedback and ratings."
            
            elif response_type == "general":
                return bot_response.get("message", "I'm here to help you with your shopping needs.")
            
            elif response_type == "error":
                return bot_response.get("message", "I encountered an issue processing your request.")
                
        return "I've processed your request and have the information ready for you."
        
    except Exception as e:
        logger.error(f"Fallback voice response failed: {e}")
        return "I've completed processing your request."

def general_talking(user_query):
    """Handle general conversation queries."""
    logger.info("HELPER_FNC module loaded successfully")
    global gemini_initialized, gemini
    
    if not gemini_initialized:
        return "I'm here to assist you with product recommendations, comparisons, and more! How can I help you today?"
    
    try:
        prompt = f"""You are a friendly e-commerce shopping assistant chatbot. The user is having a general conversation with you that's not about specific product queries.

                    Respond in a helpful, friendly manner while gently steering the conversation toward how you can help them with shopping, product recommendations, comparisons, or reviews.

                    Keep your response concise (2-3 sentences) and conversational.

                    User message: "{user_query}"

                    Your response:"""
        
        response = gemini.generate_content(prompt)
        return {"type": "general", "message": response.text.strip()}
        
    except Exception as e:
        logger.error(f"General conversation failed: {e}")
        return {"type": "general", "message": "I'm here to help you with product recommendations, comparisons, price analysis, and reviews! What can I help you find today?"}