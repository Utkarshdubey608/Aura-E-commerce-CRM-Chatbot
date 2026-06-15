#for recommended products based on user old search history and preferences.
import os
import logging
import firebase_admin
from firebase_admin import credentials, db
from datetime import datetime

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)

# for recommended products based on user old search history and preferences.
import os
import logging
import firebase_admin
from firebase_admin import credentials, db
from datetime import datetime

# Logger setup
logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)

# Firebase Initialization (use project-relative path)
current_dir = os.path.dirname(os.path.abspath(__file__))
cred_path = os.path.join(current_dir, 'aura_firebase_integration.json')

if not firebase_admin._apps:
    try:
        cred = credentials.Certificate(cred_path)
        firebase_admin.initialize_app(cred, {
            'databaseURL': 'https://ecommercechatbot-107e0-default-rtdb.firebaseio.com/'
        })
    except Exception:
        # If initialization fails, let callers handle errors when they attempt DB ops
        logger.exception('Failed to initialize Firebase in SAVE_LEADS')


def save_lead_to_db(lead, user_email, orignal_user_query, category_searched_by_user):
    """
    Saves a lead under a user's email in Firebase.
    Keeps only the most recent 5 leads per user.
    Adds an ISO timestamp to each lead.
    """

    logger.info("RECOMMEND_LOGIC module loaded successfully")
    logger.info(f"Saving lead for user: {user_email}")

    # Safe key
    email_key = user_email.replace('.', '_')
    ref = db.reference(f'/leads/{email_key}')
    current_data = ref.get()

    if current_data is None:
        current_data = []

    # Add timestamp to lead
    lead_with_timestamp = {
        'lead': lead,
        'timestamp': datetime.utcnow().isoformat(),
        'orignal_user_query': orignal_user_query,
        'category_searched_by_user': category_searched_by_user
    }

    current_data.append(lead_with_timestamp)

    # Keep only the last 5 entries
    if isinstance(current_data, list) and len(current_data) > 5:
        current_data = current_data[-5:]

    ref.set(current_data)
    logger.info('Lead saved successfully.')





