import logging
import requests
import asyncio
import os
from telegram import Update, Bot
from telegram.ext import ApplicationBuilder, CommandHandler, ContextTypes, MessageHandler, filters
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.interval import IntervalTrigger
from firebase_admin import credentials, initialize_app, db
from datetime import datetime
import firebase_admin

# --- Firebase Setup ---
FIREBASE_JSON = os.path.join(os.path.dirname(__file__), 'aura_firebase_integration.json')
if not firebase_admin._apps:
    cred = credentials.Certificate(FIREBASE_JSON)
    initialize_app(cred, {
        'databaseURL': 'https://ecommercechatbot-107e0-default-rtdb.firebaseio.com/'
    })

# --- Globals ---
BOT_TOKEN = "8092001275:AAHImf3rWRRk7uaPiW3erq8gyICIyPSFd-8"
CHAT_ID = None
recommendation_index = 0
main_event_loop = asyncio.get_event_loop()

# --- Logging ---
logging.basicConfig(format='%(asctime)s - %(name)s - %(levelname)s - %(message)s', level=logging.INFO)
logger = logging.getLogger(__name__)

# --- Recommendation Builder ---
def fetch_recommendations_from_firebase():
    ref = db.reference('/leads')
    all_leads = ref.get()
    if not all_leads:
        return ["🔍 Still gathering your preferences! Stay tuned for amazing recommendations."]
    product_list = []
    for user_leads in all_leads.values():
        for item in user_leads:
            if isinstance(item, dict) and "lead" in item:
                product_list.append(item["lead"])
    if not product_list:
        return ["📦 Nothing recommended yet. Start browsing to get personalized picks!"]
    return list(dict.fromkeys(product_list))  # remove duplicates while keeping order

recommendations = fetch_recommendations_from_firebase()

# --- Async Scheduler Wrapper ---
def async_job_wrapper(coro_func):
    def wrapper():
        asyncio.run_coroutine_threadsafe(coro_func(), main_event_loop)
    return wrapper

# --- Async Messaging Jobs ---
async def send_auto_campaign():
    if CHAT_ID:
        msg = "🚀 Time to explore! Our hottest deals are live now. Don’t miss out on limited-time offers tailored just for you!"
        await app.bot.send_message(chat_id=CHAT_ID, text=msg)

async def send_inventory_alert():
    if CHAT_ID:
        msg = "📦 Inventory Check: Some favorites are running out fast! Grab yours before they're gone."
        await app.bot.send_message(chat_id=CHAT_ID, text=msg)

async def send_followup():
    global recommendation_index, recommendations
    if CHAT_ID:
        if not recommendations:
            recommendations = fetch_recommendations_from_firebase()
        recommendation = recommendations[recommendation_index % len(recommendations)]
        msg = f"🛒 Based on your interest, here's something cool: *{recommendation}*. Want more like this?"
        await app.bot.send_message(chat_id=CHAT_ID, text=msg, parse_mode="Markdown")
        recommendation_index += 1

# --- Handlers ---
async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    global CHAT_ID
    CHAT_ID = update.effective_chat.id
    await context.bot.send_message(chat_id=CHAT_ID, text="👋 Hi! I’m your shopping assistant. I’ll keep you posted with the best picks, stock alerts & more!")

async def handle_message(update: Update, context: ContextTypes.DEFAULT_TYPE):
    global CHAT_ID
    CHAT_ID = update.effective_chat.id
    await context.bot.send_message(chat_id=CHAT_ID, text="🧠 I'm analyzing your interests. Meanwhile, feel free to ask about deals, trends, or suggestions!")

# --- Main ---
if __name__ == '__main__':
    app = ApplicationBuilder().token(BOT_TOKEN).build()
    app.add_handler(CommandHandler("start", start))
    app.add_handler(MessageHandler(filters.TEXT & (~filters.COMMAND), handle_message))

    # Start Scheduler
    scheduler = BackgroundScheduler()
    scheduler.add_job(async_job_wrapper(send_auto_campaign), trigger=IntervalTrigger(seconds=5))
    scheduler.add_job(async_job_wrapper(send_inventory_alert), trigger=IntervalTrigger(seconds=10))
    scheduler.add_job(async_job_wrapper(send_followup), trigger=IntervalTrigger(seconds=15))
    scheduler.start()

    logger.info("✅ Bot is live and jobs scheduled.")
    app.run_polling()
