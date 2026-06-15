CRM endpoints for Aura Chatbot backend

This file documents the CRM-related endpoints and how to use them.

Endpoints

1) POST /save-lead
- Purpose: Save a user lead (product/search) to Firebase for later recommendations.
- Payload (JSON):
  {
    "lead": "AirPods Pro",
    "useremail": "user@example.com",
    "original_query": "best wireless earbuds",
    "category": "audio"
  }
- Response: { success: true, message: 'Lead saved' }

2) POST /get-leads
- Purpose: Retrieve recent leads for a user and global top leads.
- Payload (JSON): { "useremail": "user@example.com" }
- Response: { success: true, leads: [...], top_leads: [...] }

3) POST /add-reminder
- Purpose: Schedule a reminder for a product. The scheduler (separate process) will check Firebase and send emails when the time matches.
- Payload (JSON):
  {
    "useremail": "user@example.com",
    "product": "AirPods Pro",
    "time": "2026-06-16 14:30",   # format: YYYY-MM-DD HH:MM (local timezone assumed)
    "original_query": "best wireless earbuds"
  }
- Response: { success: true, message: 'Reminder scheduled' }

Environment variables

- FIREBASE_DB_URL: (optional) Firebase DB URL. The project already includes `aura_firebase_integration.json` for credentials.
- REMINDER_SMTP_USER: SMTP username for sending reminder emails
- REMINDER_SMTP_PASS: SMTP password (or app password) for sending reminder emails
- REMINDER_SMTP_HOST: (optional) smtp host, default smtp.gmail.com
- REMINDER_SMTP_PORT: (optional) smtp port, default 465

How to run the scheduler

1) Install dependencies from `requirements.txt` into a virtualenv.
2) Set REMINDER_SMTP_USER and REMINDER_SMTP_PASS in your environment.
3) Run the scheduler in a separate terminal:

python reminder_scheduler.py

Notes

- The scheduler checks Firebase every minute and sends emails when a reminder's time matches the current minute.
- Times are matched using string equality with format YYYY-MM-DD HH:MM; ensure you follow the same format when creating reminders.
- For local development, you can test endpoints using curl or Postman.
