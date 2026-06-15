import os
import smtplib
import schedule
import time
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime
from firebase_admin import db
import firebase_admin
from firebase_admin import credentials
import logging


logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')


current_dir = os.path.dirname(os.path.abspath(__file__))
cred_path = os.path.join(current_dir, 'aura_firebase_integration.json')
if not firebase_admin._apps:
    try:
        cred = credentials.Certificate(cred_path)
        firebase_admin.initialize_app(cred, {
            'databaseURL': 'https://ecommercechatbot-107e0-default-rtdb.firebaseio.com/'
        })
        logging.info('Firebase initialized successfully.')
    except Exception as e:
        logging.error(f'Firebase initialization failed: {e}')
def create_reminder_email(product_name, original_query):
    product_name_encoded = product_name.replace(' ', '+')
    google_search_url = f'https://www.google.com/search?q={product_name_encoded}'

    return f"""
    <html>
    <body style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>Product Reminder</h2>
        <p>Hi there,</p>
        <p>Here's a reminder for the product you were interested in: <strong>{product_name}</strong>.</p>
        <div style="padding:10px; background:#f5f5f5; border-radius:6px;">Original search: {original_query}</div>
        <p><a href="{google_search_url}">View product on Google</a></p>
    </body>
    </html>
    """


def send_reminder_email(user_email, product_name, original_query):
    smtp_user = os.getenv('REMINDER_SMTP_USER')
    smtp_pass = os.getenv('REMINDER_SMTP_PASS')
    smtp_host = os.getenv('REMINDER_SMTP_HOST', 'smtp.gmail.com')
    smtp_port = int(os.getenv('REMINDER_SMTP_PORT', '465'))

    if not smtp_user or not smtp_pass:
        logging.error('SMTP credentials not configured. Set REMINDER_SMTP_USER and REMINDER_SMTP_PASS in env.')
        return

    try:
        msg = MIMEMultipart('alternative')
        msg['Subject'] = f'Reminder: {product_name}'
        msg['From'] = smtp_user
        msg['To'] = user_email

        html = create_reminder_email(product_name, original_query)
        msg.attach(MIMEText(html, 'html'))

        with smtplib.SMTP_SSL(smtp_host, smtp_port) as smtp:
            smtp.login(smtp_user, smtp_pass)
            smtp.send_message(msg)
            logging.info(f'Email sent to {user_email} for {product_name}')
    except Exception as e:
        logging.exception(f'Failed to send email: {e}')


def check_and_send_reminders():
    logging.info('Checking for reminders...')
    try:
        ref = db.reference('reminders')
        reminders = ref.get()
        now = datetime.now().strftime('%Y-%m-%d %H:%M')

        if not reminders:
            logging.info('No reminders found.')
            return

        for key, reminder in reminders.items():
            reminder_time = reminder.get('time')
            if reminder_time == now and not reminder.get('sent'):
                logging.info(f"Sending reminder for {reminder.get('product')} to {reminder.get('email')}")
                send_reminder_email(reminder['email'], reminder['product'], reminder.get('original_query', ''))
                ref.child(key).update({'sent': True})
    except Exception as e:
        logging.exception(f'Error checking reminders: {e}')


def main():
    logging.info('Reminder scheduler started. Listening every minute...')
    schedule.every(1).minutes.do(check_and_send_reminders)
    while True:
        schedule.run_pending()
        time.sleep(1)


if __name__ == '__main__':
    main()
