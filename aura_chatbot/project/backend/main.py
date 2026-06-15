# ================================================================================================
# FUNCTION REFERENCE - WHERE TO FIND WHAT
# ================================================================================================

# UTILITY_FNC.py - Basic utilities:
# - safe_json_parse() - JSON parsing with error handling
# - get_product_rating() - Calculate product ratings
# - extract_json_fallback() - Fallback parsing methods



# HELPER_FNC.py - Helper functions:
# - get_all_products() - Firebase data retrieval
# - detect_contextual_intent() - Context-aware intent detection
# - format_lightweight_context() - Context formatting
# - extract_lightweight_context() - Context extraction
# - generate_llm_conclusion() - Voice mode text generation
# - general_talking() - Casual conversation handler


# SAVE_LEADS.py - saves product searched by user to firebase for future recommendation:
# - save_lead_to_db() - saving function

# COMPTETIVE_PRICE_FINDER.py - Web scraping for competitive prices:
# - get_competetive_price() - Scraping product prices from Pricee.com


# MAIN FILE (this file) - Infrastructure:
# - Flask routes (/chat, /health, /analyze-image)
# - setup_firebase() - Database initialization
# - setup_gemini() - AI model setup
# - Configuration and global variables

#         :core logic functions:

# - chatbot() - Main orchestrator function
# - interpret_query() - AI-powered query parsing
# - recommend_product() - Product recommendation engine
# - compare_products() - Product comparison logic
# - analyze_price_history() - Price trend analysis
# - summarize_reviews() - AI review summarization
# - handle_reminder() - Reminder management
#######################################################################################################################################













#all modules imported here
from openai import OpenAI
import firebase_admin
from firebase_admin import credentials, db
import google.generativeai as genai
import json
import re
import logging
from dotenv import load_dotenv, find_dotenv
import traceback
import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
from PIL import Image
import io
#added for current time and date to get llm some ref frame
from datetime import datetime, timedelta
import asyncio

from firebase_admin import db

from UTILITY_FNC import *
from HELPER_FNC import *
from SAVE_LEADS import *
from COMPTETIVE_PRICE_FINDER import *


# --------------------------- FLASK SETUP ----------------------------- #

app = Flask(__name__)
CORS(app)



# --------------------------- GLOBAL VARIABLES ----------------------------- #

type_request = "text" 
conversation_contexts = {} 
MAX_CONTEXT_MESSAGES = 3  # Keep last 3 messages
env_file = find_dotenv()
load_dotenv(env_file) 
BASE_DIR = os.path.dirname(os.path.abspath(__file__))  
USER_EMAIL = "johnwick@gmail.com"  







# --------------------------- CONFIGURATION --------------------------- #

# Firebase initialization
FIREBASE_CRED_PATH = os.path.join(BASE_DIR,  'aura_firebase_integration.json')
FIREBASE_DB_URL = os.getenv('FIREBASE_DB_URL', 'https://your-firebase-project.firebaseio.com/')
if not firebase_admin._apps:
    cred = credentials.Certificate(FIREBASE_CRED_PATH)
    firebase_admin.initialize_app(cred, {
        'databaseURL': 'https://ecommercechatbot-107e0-default-rtdb.firebaseio.com'
    })

# Gemini API key (Google AI Studio key)
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY', 'YOUR_GEMINI_API_KEY')
#open ai integration:
OPENAI_API_KEY = os.getenv('OPENAI_API_KEY_env', 'YOUR_OPENAI_API_KEY')
# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)



#for image related task
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS
# -------------------------- INITIALIZATION --------------------------- #

firebase_initialized = False
gemini_initialized = False
gemini = None
orignal_user_query = None  
category_searched_by_user = None  

openai_initialized = False
openai_client = None




# --------------------------- ROUTES ----------------------------- #

@app.route('/chat', methods=['POST'])
def chat_endpoint():
    global type_request, conversation_contexts,USER_EMAIL
    
    try:
        data = request.get_json()
        
        if not data or 'message' not in data:
            return jsonify({
                'error': 'Message is required',
                'response': 'Please provide a message.'
            }), 400
        
        user_message = data['message'].strip()
        type_request = data.get('type', 'text')
        session_id = data.get('session_id', 'default_session')  
        USER_EMAIL = data.get('useremail', USER_EMAIL) 
        
        if not user_message:
            return jsonify({
                'error': 'Empty message',
                'response': 'Please provide a valid message.'
            }), 400
        
        context = conversation_contexts.get(session_id, [])

        bot_response, parsed_data = chatbot(user_message, session_id, context)

        original_response = bot_response

        if type_request == "voice" and isinstance(bot_response, dict):
            bot_response = generate_llm_conclusion(user_message, bot_response)

        if session_id not in conversation_contexts:
            conversation_contexts[session_id] = []

        lightweight_context = extract_lightweight_context(user_message, original_response, parsed_data.get('category'), parsed_data.get('intent'))
        if lightweight_context:
            conversation_contexts[session_id].append(lightweight_context)    
        if len(conversation_contexts[session_id]) > MAX_CONTEXT_MESSAGES:
            conversation_contexts[session_id] = conversation_contexts[session_id][-MAX_CONTEXT_MESSAGES:]
        
        return jsonify({
            'data': bot_response,
            'status': 'success'
        })
        
    except Exception as e:
        logger.error(f"Flask endpoint error: {e}")
        logger.error(traceback.format_exc())
        return jsonify({
            'error': 'Internal server error',
            'response': 'Sorry, I encountered an error processing your request. Please try again later.',
            'detail': str(e)
        }), 500


@app.route('/env-check', methods=['GET'])
def env_check():
    """Return presence of key environment variables for quick debugging (non-secret)."""
    try:
        return jsonify({
            'GEMINI_API_KEY_present': bool(os.getenv('GEMINI_API_KEY')),
            'OPENAI_API_KEY_present': bool(os.getenv('OPENAI_API_KEY_env')),
            'FIREBASE_DB_URL': os.getenv('FIREBASE_DB_URL'),
            'FIREBASE_CRED_PATH_exists': os.path.exists(FIREBASE_CRED_PATH)
        })
    except Exception as e:
        logger.error(f"Env check failed: {e}")
        logger.error(traceback.format_exc())
        return jsonify({'error': str(e)}), 500

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint to verify server is running"""
    return jsonify({
        'status': 'healthy',
        'firebase_connected': firebase_initialized,
        'gemini_connected': gemini_initialized,
        'openai_connected': openai_initialized 
    })






@app.route('/analyze-image', methods=['POST'])
def analyze_image():
    """Analyze uploaded image using Gemini Vision"""
    global gemini_initialized, gemini
    
    try:
        if 'image' not in request.files:
            return jsonify({'success': False, 'error': 'No image file provided'}), 400
        
        file = request.files['image']
        if file.filename == '':
            return jsonify({'success': False, 'error': 'No image file selected'}), 400
        
        if not file.content_type.startswith('image/'):
            return jsonify({'success': False, 'error': 'File is not an image'}), 400
        
        if not gemini_initialized:
            return jsonify({'success': False, 'error': 'AI vision service unavailable'}), 503
        
        image_data = file.read()
        image = Image.open(io.BytesIO(image_data))
        
        prompt = """Analyze this image and provide a detailed but concise description of what you see. 
        Focus on identifying:
        1. Main objects, products, or items
        2. Brand names if visible
        3. Key features or characteristics
        4. Context or setting
        
        Provide the response in a format suitable for product search or information retrieval."""
        
        response = gemini.generate_content([prompt, image])
        
        if response.text:
            return jsonify({
                'success': True, 
                'description': response.text.strip()
            })
        else:
            return jsonify({'success': False, 'error': 'No description generated'}), 500
            
    except Exception as e:
        logger.error(f"Error analyzing image: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500
    



@app.route('/get-leads', methods=['POST'])
def get_leads():
    """
    Retrieves recent leads for a given user and global top 3 leads across all users
    """
    try:
        data = request.get_json()
        user_email = data.get('useremail')

        if not user_email:
            return jsonify({'success': False, 'error': 'User email is required'}), 400

        logger.info(f"Getting leads for user: {user_email}")
        email_key = user_email.replace(".", "_")
        user_ref = db.reference(f'/leads/{email_key}')
        user_leads = user_ref.get()

        all_leads_ref = db.reference('/leads')
        all_users_leads = all_leads_ref.get()

        from collections import Counter
        lead_counter = Counter()

        if all_users_leads:
            for user, leads in all_users_leads.items():
                if isinstance(leads, list):
                    for lead in leads:
                        lead_name = lead.get('lead', 'Unknown Item')
                        lead_counter[lead_name] += 1

        top_leads_raw = lead_counter.most_common(3)
        top_leads = []
        for i, (lead_name, count) in enumerate(top_leads_raw):
            top_leads.append({
                'id': i + 1,
                'query': lead_name,
                'count': count,
                'image': f"https://via.placeholder.com/80x80/0ea5e9/ffffff?text={lead_name[:2].upper()}",
                'type': 'product'
            })

        formatted_leads = []
        if user_leads:
            recent_sorted = sorted(user_leads, key=lambda x: x.get('timestamp', 0), reverse=True)[:5]
            for i, lead in enumerate(recent_sorted):
                formatted_leads.append({
                    'id': i + 1,
                    'query': lead.get('lead', 'Unknown Item'),
                    'image': f"https://via.placeholder.com/80x80/6366f1/ffffff?text={lead.get('name', 'Item')[:2].upper()}",
                    'timestamp': lead.get('timestamp'),
                    'type': 'product'
                })

        return jsonify({
            'success': True,
            'leads': formatted_leads,
            'top_leads': top_leads
        })

    except Exception as e:
        logger.error(f"Error getting leads: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/save-lead', methods=['POST'])
def save_lead_endpoint():
    """
    Saves a lead to Firebase for a user.
    Expected JSON: { lead, useremail, original_query, category }
    """
    try:
        data = request.get_json() or {}
        lead = data.get('lead')
        user_email = data.get('useremail', USER_EMAIL)
        original_query = data.get('original_query', '')
        category = data.get('category', None)

        if not lead or not user_email:
            return jsonify({'success': False, 'error': 'lead and useremail are required'}), 400

        save_lead_to_db(lead, user_email, original_query, category)

        return jsonify({'success': True, 'message': 'Lead saved'})
    except Exception as e:
        logger.error(f"Error saving lead: {e}")
        logger.error(traceback.format_exc())
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/add-reminder', methods=['POST'])
def add_reminder():
    """
    Add a reminder entry to Firebase.
    Expected JSON: { useremail, product, time (YYYY-MM-DD HH:MM), original_query }
    """
    try:
        data = request.get_json() or {}
        user_email = data.get('useremail')
        product = data.get('product')
        time_str = data.get('time')
        original_query = data.get('original_query', '')

        if not user_email or not product or not time_str:
            return jsonify({'success': False, 'error': 'useremail, product and time are required'}), 400

        reminders_ref = db.reference('reminders')
        new_ref = reminders_ref.push()
        new_ref.set({
            'email': user_email,
            'product': product,
            'time': time_str,
            'original_query': original_query,
            'sent': False
        })

        return jsonify({'success': True, 'message': 'Reminder scheduled'})
    except Exception as e:
        logger.error(f"Error adding reminder: {e}")
        logger.error(traceback.format_exc())
        return jsonify({'success': False, 'error': str(e)}), 500






# --------------------------- FIREBASE/GEMINI FUNCTIONS INITIALIZE----------------------------- #
def setup_firebase():
    """Initialize Firebase with error handling"""
    global firebase_initialized
    try:
        if not firebase_admin._apps:
            cred = credentials.Certificate(FIREBASE_CRED_PATH)
            firebase_admin.initialize_app(cred, {
                'databaseURL': FIREBASE_DB_URL
            })
        firebase_initialized = True
        logger.info("Firebase initialized successfully")
    except Exception as e:
        logger.error(f"Firebase initialization failed: {e}")
        firebase_initialized = False

def setup_gemini():
    """Initialize Gemini with error handling"""
    global gemini_initialized, gemini
    try:
        logger.info(f"Initializing Gemini with key present: {bool(GEMINI_API_KEY)}")
        if GEMINI_API_KEY:
            masked = GEMINI_API_KEY[:4] + '...' + GEMINI_API_KEY[-4:]
            logger.info(f"Gemini key (masked): {masked}")

        genai.configure(api_key=GEMINI_API_KEY)
        gemini = genai.GenerativeModel('gemini-2.5-flash')  
        gemini_initialized = True

        initialize_gemini_helper(gemini, gemini_initialized)

        logger.info("Gemini initialized successfully")
    except Exception as e:
        logger.error(f"Gemini initialization failed: {e}")
        logger.error(traceback.format_exc())
        gemini_initialized = False
        try:
            initialize_gemini_helper(None, False)
        except Exception:
            logger.error("Failed to initialize gemini helper on error")
 
def setup_openai():
    """Initialize OpenAI for query interpretation"""
    global openai_initialized, openai_client
    try:
        print(f"OpenAI API Key exists: {bool(OPENAI_API_KEY)}")
        openai_client = OpenAI(api_key=OPENAI_API_KEY)
        
        openai_initialized = True
        logger.info("OpenAI initialized successfully")
    except Exception as e:
        print(f"OpenAI setup error: {e}")
        logger.error(f"OpenAI initialization failed: {e}")
        openai_initialized = False


setup_firebase()
setup_gemini()
setup_openai() 





# --------------------------- CORE LOGIC ----------------------------- #




def interpret_query(user_input, context=None):
    """Uses OpenAI to extract structured intent and parameters"""
    global openai_initialized, openai_client

    print("context", context)
    user_lower = user_input.lower()
    
    contextual_intent = detect_contextual_intent(user_input, context)
    
    if contextual_intent and context:
        for ctx in reversed(context):
            if ctx.get("intent") == "recommend_product" and ctx.get("category"):
                return {
                    "intent": contextual_intent,
                    "category": ctx["category"],
                    "product_names": [],
                    "filters": {}
                }
    
    if any(word in user_lower for word in ['review', 'feedback', 'rating', 'opinion']) and \
       any(word in user_lower for word in ['first', 'top', 'best', 'that', 'it', 'one']) and context:
        for ctx in reversed(context):
            if ctx.get("products") and ctx.get("category"):
                return {
                    "intent": "summarize_reviews",
                    "category": ctx["category"],
                    "product_names": [],
                    "filters": {}
                }
    
    if any(word in user_lower for word in ['price', 'cost', 'cheaper', 'expensive']) and \
       any(word in user_lower for word in ['first', 'top', 'best', 'that', 'it', 'one']) and context:
        for ctx in reversed(context):
            if ctx.get("products") and ctx.get("category"):
                return {
                    "intent": "price_analysis",
                    "category": ctx["category"],
                    "product_names": [],
                    "filters": {}
                }
    if any(word in user_lower for word in ['compare', 'comparison', 'vs', 'versus', 'difference']) and \
       any(word in user_lower for word in ['that', 'it', 'first', 'top', 'best', 'previous']) and context:
        for ctx in reversed(context):
            if ctx.get("intent") == "recommend_product" and ctx.get("category"):
                return {
                    "intent": "compare_products",
                    "category": ctx["category"],
                    "product_names": [],
                    "filters": {}
                }
    
    if 'remind' in user_lower and any(word in user_lower for word in ['that', 'it', 'first', 'top', 'one']) and context:
        for ctx in reversed(context):
            if ctx.get("products"):
                return {
                    "intent": "remind_product",
                    "category": ctx.get("category"),
                    "product_names": [],
                    "filters": {},
                    "product": ctx["products"][0]["name"],
                    "reminder_time": "needs_parsing",
                    "user_email": "as0711@srmist.edu.in",
                    "original_query": user_input
                }

    if not openai_initialized:
        logger.warning("OpenAI not initialized, using fallback parsing")
        return extract_json_fallback(user_input)

    prompt = f"""
    You are a product assistant. Your ONLY task is to output a **STRICT VALID JSON object** based on the user query and recent context. 
    Do NOT include explanations, markdown, or text outside the JSON. 
    The response MUST be parseable by Python's `json.loads`.

    Current date and time: {datetime.now().strftime('%Y-%m-%d %H:%M')} (24-hour format)

    Return ONLY a JSON object with these keys:
    - "intent": one of ["compare_products", "recommend_product", "price_analysis", "summarize_reviews", "general_talking", "remind_product"]
    - "category": one of ["Laptop", "Mobile", "TV", "Earphones", "HardDrive", "Watch"] or null
    - "product_names": array of specific product names mentioned (empty array if none)
    - "filters": object with optional keys:
        - "price" (with "min" and/or "max" values)
        - "features" (array of feature keywords)
        - "sort_by_price": "highest" or "lowest"
        - "sort_by_rating": true or false
        - "min_rating": integer

    CRITICAL INTENT CLASSIFICATION RULES:
    - If user mentions ANY product category (laptop, mobile, tv, earphones, harddrive, watch/smartwatch) + words like "top", "best", "recommend", "suggest", "good", "buy", "show me", "need" -> intent MUST be "recommend_product"
    - Examples:
    - "top smartwatches 2025" -> intent: "recommend_product", category: "Watch"
    - "best laptops under 50000" -> intent: "recommend_product", category: "Laptop"
    - Only use "general_talking" for greetings, casual chat, or non-product related questions
    - NEVER classify product search queries as "general_talking"
    - Map "smartwatch/smart watch" to category "Watch"

    SPECIAL INTERPRETATION RULES:
    - If the user mentions "4k" or "4K" in the context of TVs, ALWAYS interpret it as a feature meaning "4K resolution", NOT as a price.
    - If the user mentions "under 4000", "below 50000", "price less than X", "within Y budget" → interpret as a PRICE filter.
    - Distinguish between resolution ("4K", "1080p", "8K") and price (numerical amounts with currency or "under/below").

    IMPORTANT CONTEXT RULES:
    - If user mentions "review", "feedback", "rating" with "first", "top", "best", "that", "it" -> intent MUST be "summarize_reviews"
    - If user mentions "price", "cost" with "first", "top", "best", "that", "it" -> intent MUST be "price_analysis"
    - If user mentions "compare", "vs", "versus" -> intent MUST be "compare_products"
    - Only use "compare_products" if explicit comparison words are present

    If intent is "remind_product", include these additional keys:
    - "product": the product to remind about (string)
    - "reminder_time": the time in "YYYY-MM-DD HH:MM" format (absolute 24-hour format)
    - "user_email": the email to send reminder to (default: "as0711@srmist.edu.in")
    - "original_query": the complete user query as provided (string)

    For reminder time conversion (current time is {datetime.now().strftime('%Y-%m-%d %H:%M')}):
    - "in 3 minutes" → add 3 minutes to current time
    - "in 2 hours" → add 2 hours to current time
    - "tomorrow at 9 AM" → next day at 09:00
    - "after 30 minutes" → add 30 minutes to current time
    - Always convert relative times to absolute "YYYY-MM-DD HH:MM" format.

    Recent context: {format_lightweight_context(context[-3:] if context else [])}

    User query: "{user_input}"

    Respond ONLY with VALID JSON:
    """


    try:
        response = openai_client.chat.completions.create(
            model="gpt-4.1-mini",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=500,
            temperature=0.1
        )
        return safe_json_parse(response.choices[0].message.content)
    except Exception as e:
        logger.error(f"Query interpretation failed: {e}")
        return extract_json_fallback(user_input)


def get_all_products(category):
    """Get all products under a category from Firebase."""
    global firebase_initialized
    
    if not firebase_initialized:
        logger.error("Firebase not initialized")
        return {}
    
    try:
        # Convert to lowercase to match Firebase structure
        category_lower = category.lower()
        products = db.reference(f"categories/{category_lower}/products").get()
        return products if products else {}
    except Exception as e:
        logger.error(f"Failed to fetch products: {e}")
        return {}

def compare_products(products, product_names, context=None):
    """Compare two products from the list by name, considering context."""
    if not products:
        return {"type": "error", "message": "No products available in this category."}
    
    results = []
    
    if not product_names and context:
        for ctx in reversed(context):  
            if ctx.get("intent") == "recommend_product" and ctx.get("products"):
                prev_products = ctx["products"][:2]
                for prev_prod in prev_products:
                    matches = [
                        p for p in products.values() 
                        if prev_prod["name"].lower() in p.get("name", "").lower()
                    ]
                    if matches:
                        results.append(matches[0])
                break
    
    for name in product_names:
        matches = [
            p for p in products.values() 
            if any(word.lower() in p.get("name", "").lower() for word in name.split())
        ]
        if matches:
            results.append(matches[0])
    
    if len(results) < 2:
        if len(products) >= 2:
            sorted_products = sorted(
                products.values(), 
                key=lambda x: get_product_rating(x), 
                reverse=True
            )
            results = sorted_products[:2]
        else:
            return {"type": "error", "message": "❌ Not enough products available for comparison."}
    
   
    
    p1, p2 = results[0], results[1]
    p1_rating = get_product_rating(p1)
    p2_rating = get_product_rating(p2)
    p1_reviews_count = len(p1.get("reviews", []))
    p2_reviews_count = len(p2.get("reviews", []))
#storing the first product in db for lead generation/recommendation
    save_lead_to_db(p1.get('name', 'Product 1'),USER_EMAIL,orignal_user_query,category_searched_by_user)
###################################################################
    
    return {
        "type": "comparison",
        "title": "Product Comparison",
        "products": [
            {
                "name": p1.get('name', 'Product 1'),
                "price": p1.get('price', {}).get('current', 'N/A'),
                "rating": p1_rating,
                "reviews_count": p1_reviews_count,
                "specs": {
                    "processor": p1.get('specs', {}).get('processor', 'N/A'),
                    "ram": p1.get('specs', {}).get('ram', 'N/A'),
                    "storage": p1.get('specs', {}).get('storage', 'N/A')
                },
                "features": p1.get('features', [])
            },
            {
                "name": p2.get('name', 'Product 2'),
                "price": p2.get('price', {}).get('current', 'N/A'),
                "rating": p2_rating,
                "reviews_count": p2_reviews_count,
                "specs": {
                    "processor": p2.get('specs', {}).get('processor', 'N/A'),
                    "ram": p2.get('specs', {}).get('ram', 'N/A'),
                    "storage": p2.get('specs', {}).get('storage', 'N/A')
                },
                "features": p2.get('features', [])
            }
        ],
        "winner": p1.get('name', 'Product 1') if p1_rating > p2_rating else p2.get('name', 'Product 2') if p2_rating > p1_rating else "Tie"
    }

def general_talking(user_query):
    """Handle general conversation queries with emotion awareness."""
    global gemini_initialized, gemini

    if not gemini_initialized:
        return "🤖 I'm here to assist you with product recommendations, comparisons, and more! How can I help you today?"

    def detect_emotion(text):
        text = text.lower()
        if any(word in text for word in ["sad", "tired", "depressed", "upset", "unhappy", "down"]):
            return "sad"
        elif any(word in text for word in ["angry", "annoyed", "frustrated", "mad"]):
            return "angry"
        elif any(word in text for word in ["happy", "great", "awesome", "excited", "joy"]):
            return "happy"
        elif any(word in text for word in ["confused", "lost", "unsure", "don't know"]):
            return "confused"
        return "neutral"

    emotion = detect_emotion(user_query)

    try:
        prompt = f"""You are a friendly and emotionally intelligent e-commerce assistant chatbot.

User seems to be feeling: {emotion.upper()}.

Respond to the user's tone empathetically, then gently guide them toward how you can help with product suggestions, comparisons, reviews, or shopping help.

Your reply should be 2-3 sentences long, friendly, and concise.

User message: "{user_query}"

Your response:"""

        response = gemini.generate_content(prompt)
        return {"type": "general", "message": response.text.strip()}

    except Exception as e:
        logger.error(f"General conversation failed: {e}")
        return "🤖 I'm here to help you with product recommendations, comparisons, price analysis, and reviews! What can I help you find today?"

def recommend_product(products, filters, context=None):
    """IMPROVED: Recommend products with better filtering and sorting logic"""


    if not products:
        return {"type": "error", "message": "No products available in this category."}
    
    # Use context to refine recommendations if available
    if context:
        for ctx in reversed(context):
            if ctx.get("intent") == "recommend_product" and ctx.get("category"):
                # If user is asking for similar category, inherit some filters
                if not filters.get("price") and "budget" in ctx.get("query", ""):
                    # Try to extract budget from previous query
                    pass


    if not products:
        return {"type": "error", "message": "No products available in this category."}
    
    # Use context to refine recommendations if available
    if context:
        for ctx in reversed(context):
            if ctx.get("intent") == "recommend_product" and ctx.get("category"):
                # If user is asking for similar category, inherit some filters
                if not filters.get("price") and "budget" in ctx.get("query", ""):
                    # Try to extract budget from previous query
                    pass
    
    # Rest of existing function...
    """IMPROVED: Recommend products with better filtering and sorting logic"""
    if not products:
        return {"type": "error", "message": "No products available in this category."}
    
    results = []
    min_price = filters.get("price", {}).get("min")
    max_price = filters.get("price", {}).get("max")
    required_features = filters.get("features", [])
    sort_by_price = filters.get("sort_by_price")
    sort_by_rating = filters.get("sort_by_rating", False)
    min_rating = filters.get("min_rating", 0)
    
    logger.info(f"Filtering with: min_price={min_price}, max_price={max_price}, features={required_features}")
    
    for product_id, p in products.items():
        current_price = p.get("price", {}).get("current")
        
        # Skip products without price info
        if not current_price:
            continue
            
        # Price range filter
        if min_price and current_price < min_price:
            continue
        if max_price and current_price > max_price:
            continue
        
        # Rating filter
        product_rating = get_product_rating(p)
        if product_rating < min_rating:
            continue
        
        # Feature filter - IMPROVED logic
        if required_features:
            product_features = [f.lower() for f in p.get("features", [])]
            product_name_lower = p.get("name", "").lower()
            product_specs = p.get("specs", {})
            
            # Check features in multiple places
            matched_features = 0
            for required_feature in required_features:
                required_lower = required_feature.lower()
                
                # Check in features array
                if any(required_lower in feature for feature in product_features):
                    matched_features += 1
                # Check in product name
                elif required_lower in product_name_lower:
                    matched_features += 1
                # Check in specs
                elif any(required_lower in str(spec_value).lower() for spec_value in product_specs.values()):
                    matched_features += 1
            
            # Require at least 50% of features to match for flexibility
            if matched_features < len(required_features) * 0.5:
                continue
        
        results.append(p)
    
    if not results:
        price_msg = ""
        if min_price and max_price:
            price_msg = f" between ₹{min_price:,} and ₹{max_price:,}"
        elif max_price:
            price_msg = f" under ₹{max_price:,}"
        elif min_price:
            price_msg = f" above ₹{min_price:,}"
        
        feature_msg = f" with {', '.join(required_features)}" if required_features else ""
        
        return {
            "type": "error",
            "message": f"No products found{price_msg}{feature_msg} matching your criteria."
        }

    # IMPROVED: Better sorting logic
    if sort_by_price == "highest":
        results.sort(key=lambda x: x.get('price', {}).get('current', 0), reverse=True)
        title = "Most Expensive Options"
    elif sort_by_price == "lowest":
        results.sort(key=lambda x: x.get('price', {}).get('current', float('inf')))
        title = "Budget-Friendly Options"
    elif sort_by_rating or ("top" in str(filters) or "best" in str(filters)):
        # For "top" or "best" queries, prioritize by rating first, then by price (ascending)
        results.sort(key=lambda x: (get_product_rating(x), -x.get('price', {}).get('current', 0)), reverse=True)
        title = "Top Rated Options"
    else:
        # Default: Sort by a balanced score (rating weighted with price consideration)
        def balanced_score(product):
            rating = get_product_rating(product)
            price = product.get('price', {}).get('current', 0)
            # Normalize price to 0-5 scale (inverse - lower price = higher score)
            if max_price:
                price_score = 5 * (1 - (price / max_price)) if price <= max_price else 0
            else:
                price_score = 5 * (1 - (price / 200000)) if price <= 200000 else 0  # Assume 2L as high-end
            
            # Weighted average: 70% rating, 30% price value
            return (0.7 * rating) + (0.3 * max(0, price_score))
        
        results.sort(key=balanced_score, reverse=True)
        title = "Best Value Recommendations"

    # Limit to top 5 results and create response
    products_list = []
    for i, p in enumerate(results[:5], 1):
        price = p.get('price', {}).get('current', 'N/A')
        rating = get_product_rating(p)
        reviews_count = len(p.get("reviews", []))
        
        # Dynamic badge assignment
        if sort_by_price == "highest":
            badge = "Premium Choice"
        elif sort_by_price == "lowest":
            badge = "Best Value"
        elif rating >= 4.5:
            badge = "Highly Rated"
        elif rating >= 4.0:
            badge = "Good Choice"
        else:
            badge = "Budget Option"
        
        products_list.append({
            "rank": i,
            "name": p.get('name', 'Unknown Product'),
            "price": price,
            "rating": rating,
            "reviews_count": reviews_count,
            "features": p.get('features', [])[:5],  # Limit features displayed
            "badge": badge,
            "specs": p.get('specs', {})
        })
#storing the first product in db for lead generation/recommendation
    save_lead_to_db(products_list[0]['name'],USER_EMAIL,orignal_user_query,category_searched_by_user)
###################################################################

    return {
        "type": "recommendations",
        "title": title,
        "products": products_list,
        "total_found": len(results),
        "filters_applied": {
            "price_range": f"₹{min_price:,} - ₹{max_price:,}" if min_price and max_price else f"Under ₹{max_price:,}" if max_price else "No price filter",
            "features": required_features if required_features else "No feature filter",
            "sort_by": sort_by_price or ("rating" if sort_by_rating else "balanced_score")
        }
    }

def analyze_price_history(products, product_name, context=None):
    # If no product name provided, try to get from context
    if not product_name and context:
        for ctx in reversed(context):
            if ctx.get("products") and len(ctx["products"]) > 0:
                product_name = ctx["products"][0]["name"]
                break

    """Analyze product price history to show if it was cheaper."""
    if not products:
        return {"type": "error", "message": "No products available in this category."}
    
    # Find the product
    product = None
    for p in products.values():
        if product_name.lower() in p.get("name", "").lower():
            product = p
            break
    
    if not product:
        return {"type": "error", "message": f"Product '{product_name}' not found."}
    
    current_price = product.get("price", {}).get("current")
    price_history = product.get("price", {}).get("priceHistory", [])
    
    if not current_price:
        return {"type": "error", "message": f"Price information not available for {product.get('name', 'this product')}."}
    
    if not price_history:
        return {"type": "price_analysis", "product_name": product.get('name'), "current_price": current_price, "has_history": False}
    
    cheaper_prices = [h for h in price_history if h.get("price", float('inf')) < current_price]
    
    if not cheaper_prices:
        return {"type": "price_analysis", "product_name": product.get('name'), "current_price": current_price, "is_lowest": True}
    
    best_deal = min(cheaper_prices, key=lambda x: x.get("price", float('inf')))
    savings = current_price - best_deal.get("price", 0)
    #storing the first product in db for lead generation/recommendation
    save_lead_to_db( product.get('name'),USER_EMAIL,orignal_user_query,category_searched_by_user)
###################################################################
    
    return {
        "type": "price_analysis",
        "product_name": product.get('name'),
        "current_price": current_price,
        "lowest_price": best_deal.get("price", 0),
        "lowest_price_date": best_deal.get("date", "N/A"),
        "savings": savings,
        "savings_percentage": round((savings/current_price)*100, 1),
        "is_lowest": False
    }

def summarize_reviews(products, product_name, context=None):
    # If no product name provided, try to get from context
    if not product_name and context:
        for ctx in reversed(context):
            if ctx.get("products") and len(ctx["products"]) > 0:
                product_name = ctx["products"][0]["name"]
                break

    """Use Gemini to summarize product reviews."""
    global gemini_initialized, gemini
    
    if not products:
        return {"type": "error", "message": "No products available in this category."}
    
    # Find the product
    product = None
    for p in products.values():
        if product_name.lower() in p.get("name", "").lower():
            product = p
            break
    
    if not product:
        return f"❌ Product '{product_name}' not found."
    
    reviews = product.get("reviews", [])
    if not reviews:
        return f"🗒️ No reviews available for **{product.get('name')}**"
    
    # Calculate rating statistics
    total_reviews = len(reviews)
    avg_rating = get_product_rating(product)
    rating_distribution = {5: 0, 4: 0, 3: 0, 2: 0, 1: 0}
    
    for review in reviews:
        rating = review.get("rating", 0)
        if rating in rating_distribution:
            rating_distribution[rating] += 1
    
    # Basic summary without Gemini if API is not available
    if not gemini_initialized:
        return f"""📝 **Review Summary for {product.get('name')}**

📊 **Rating Breakdown**:
⭐ Average Rating: {avg_rating}/5 ({total_reviews} reviews)
• 5 stars: {rating_distribution[5]} reviews
• 4 stars: {rating_distribution[4]} reviews  
• 3 stars: {rating_distribution[3]} reviews
• 2 stars: {rating_distribution[2]} reviews
• 1 star: {rating_distribution[1]} reviews

💡 Recent feedback highlights the product's key strengths and areas for improvement.
Check individual reviews for detailed insights."""
    
    # Use Gemini for detailed summary
    try:
        review_texts = []
        for review in reviews[:10]:
            comment = review.get("comment", "").strip()
            rating = review.get("rating", 0)
            if comment:
                review_texts.append(f"[{rating}/5] {comment}")
        
        if not review_texts:
            return f"""📝 **Review Summary for {product.get('name')}**

📊 **Rating Statistics**:
⭐ Average Rating: {avg_rating}/5 ({total_reviews} reviews)

🗒️ No detailed review comments available."""
        
        joined_reviews = "\n".join(review_texts)
        # prompt for Gemini summarization in summarize_reviews function
        prompt = f"""
        You are a product review summarizer.

        Based on the following user reviews, generate a summary in **strict JSON format only**, with the following structure:

        {{
        "positives": "string (summarize the main strengths as bullet points using • symbol, with each positive point on a new line. Keep each point concise - 1-2 sentences max)",
        "negatives": "string (summarize common issues as bullet points using • symbol, with each negative point on a new line. Keep each point concise - 1-2 sentences max)", 
        "value_for_money": "string (describe how users perceive the product's value relative to its price in 2-3 sentences)",
        "recommended_for": "string (explain who this product is ideal for using bullet points with • symbol, listing different user types on separate lines)",
        "overall_recommendation": "string (give a conclusive opinion in 2-3 sentences based on the above points)"
        }}

        User Reviews:
        {joined_reviews}"""
        
        response = gemini.generate_content(prompt)
        
#storing the first product in db for lead generation/recommendation
        save_lead_to_db(product.get('name'),USER_EMAIL,orignal_user_query,category_searched_by_user)
###################################################################

#to get competetive price fro other websites
        competetion=asyncio.run(get_competetive_price(product.get('name')))
        
        
        
        return {
            "type": "review_summary",
            "product_name": product.get('name'),
            "total_reviews": total_reviews,
            "average_rating": avg_rating,
            "rating_distribution": rating_distribution,
            "summary": response.text,
            "has_detailed_summary": True,
            "competetion": competetion
        }       
    except Exception as e:
        logger.error(f"Review summarization failed: {e}")
        return f"""📝 **Review Summary for {product.get('name')}**

📊 **Rating Statistics**:
⭐ Average Rating: {avg_rating}/5 ({total_reviews} reviews)

❌ Unable to generate detailed summary, but all reviews are available for reference."""



def handle_reminder(parsed_data):
    """Handle reminder creation with validation"""
    try:
        product = parsed_data.get("product")
        reminder_time = parsed_data.get("reminder_time") 
        user_email = parsed_data.get("user_email", "as0711@srmist.edu.in")
        original_query = parsed_data.get("original_query", "")

        if not product or not reminder_time:
            return {
                "type": "error",
                "message": "❌ Missing product name or reminder time. Please specify both."
            }

        # Validate time format and check if it's in the future
        try:
            dt_obj = datetime.strptime(reminder_time, "%Y-%m-%d %H:%M")
            if dt_obj < datetime.now():
                return {
                    "type": "error", 
                    "message": "❌ Reminder time is in the past. Please provide a future time."
                }
        except ValueError:
            return {
                "type": "error",
                "message": "❌ Invalid time format. Please try again with a clear time."
            }

        # Save to Firebase
        try:
            ref = db.reference('reminders')
            ref.push({
                'product': product,
                'time': reminder_time,
                'email': user_email,
                'original_query': original_query, 
                'sent': False,
                'created_at': datetime.now().isoformat()
            })
            
            return {
                "type": "reminder_success",
                "message": f"✅ Reminder set for **{product}** at **{reminder_time}**",
                "product": product,
                "time": reminder_time,
                "email": user_email,
                'original_query': original_query
            }
            
        except Exception as firebase_err:
            logger.error(f"Firebase write error: {firebase_err}")
            return {
                "type": "error",
                "message": "❌ Failed to save reminder. Please try again."
            }
            
    except Exception as e:
        logger.error(f"Reminder handling error: {e}")
        return {
            "type": "error", 
            "message": "❌ Error processing reminder request."
        }

# --------------------------- CHATBOT HANDLER ----------------------------- #


def chatbot(user_query, session_id=None, context=None):
    global orignal_user_query,category_searched_by_user
    orignal_user_query = user_query  # Store the original query for context

    """Main chatbot processing function"""
    try:
        # Parse the query
        parsed = interpret_query(user_query, context)
        print("🔍 Parsed JSON:\n", parsed)
        category_searched_by_user = parsed.get("category", None)
        logger.info(f"Parsed query: intent={parsed['intent']}, category={parsed.get('category')}, filters={parsed.get('filters', {})}")
        
        # Get products for the category (skip for general talking)
        if parsed["intent"] != "general_talking":
            if parsed.get("category"):
                products = get_all_products(parsed["category"])
                if not products:
                    return f"❌ No products available in {parsed['category']} category."
            else:
                products = {}
        else:
            products = {}  # Empty for general talking
        
        # Route to appropriate handler
        intent = parsed["intent"]
        bot_response = ""

        if intent == "compare_products":
            bot_response = compare_products(products, parsed["product_names"], context)

        elif intent == "recommend_product":
            bot_response = recommend_product(products, parsed.get("filters", {}), context)

        elif intent == "price_analysis":
            product_name = parsed["product_names"][0] if parsed["product_names"] else None
            if not product_name and not context:
                return "❌ Please specify a product name for price analysis.", parsed
            bot_response = analyze_price_history(products, product_name, context)

        elif intent == "summarize_reviews":
            product_name = parsed["product_names"][0] if parsed["product_names"] else None
            if not product_name and not context:
                return "❌ Please specify a product name for review summary.", parsed
            bot_response = summarize_reviews(products, product_name, context)

        elif intent == "general_talking":
            bot_response = general_talking(user_query)

        elif intent == "remind_product":
            bot_response = handle_reminder(parsed)

        else:
            bot_response = (
                "🤖 I can help you with:\n"
                "• Product recommendations\n"
                "• Product comparisons\n"
                "• Price history analysis\n"
                "• Review summaries\n"
                "\nWhat would you like to know?"
            )

        # Don't convert here - let the endpoint handle voice conversion
        return bot_response, parsed

    except Exception as e:
        logger.error(f"Error processing query: {e}")
        return "❌ Sorry, I encountered an error. Please try rephrasing your question."








# ----------------------------- MAIN APPLICATION ----------------------------- #

def main():
    """Main application - now runs Flask server"""
    print("🤖 E-commerce Chatbot Flask Server Starting!")
    
    if not firebase_initialized:
        print("⚠️  Warning: Firebase connection failed - some features may not work")
    if not gemini_initialized:
        print("⚠️  Warning: Gemini AI connection failed - using basic text processing")
    
    print("\n🌐 Server will run on http://localhost:5001")
    print("📡 Chat endpoint: http://localhost:5001/chat")
    print("❤️  Health check: http://localhost:5001/health")
    print("\nPress Ctrl+C to stop the server.\n")
    
    # Run Flask app
    app.run(
        host='0.0.0.0',  # Accept connections from any IP
        port=5001,
        debug=True,      # Enable debug mode for development
        threaded=True    # Handle multiple requests
    )

if __name__ == "__main__":
    main()
