"""Central config: loads .env and exposes app-wide constants."""
import os
from pathlib import Path
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

# Public site
SITE_URL = os.environ.get("SITE_URL", "https://leadtroopers.com").rstrip("/")

# Email (Resend API — https://resend.com/docs/api-reference/emails/send-email)
RESEND_API_URL = os.environ.get("RESEND_API_URL", "https://api.resend.com/emails")
RESEND_API_KEY = os.environ.get("RESEND_API_KEY", "")
EMAIL_FROM = os.environ.get("EMAIL_FROM", "Lead Troopers <hello@leadtroopers.com>")
EMAIL_FROM_NAME = os.environ.get("EMAIL_FROM_NAME", "Lead Troopers")
LEAD_NOTIFY_TO = os.environ.get("LEAD_NOTIFY_TO", "admin@leadtroopers.com")

# Auth
JWT_SECRET = os.environ.get("JWT_SECRET", "change-me")
JWT_ALGO = "HS256"
JWT_EXP_HOURS = 24
ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "admin@leadtroopers.com")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "LeadTroopers@2026")

# Rate limit (in-memory sliding window)
RATE_LIMIT_MAX = 5
RATE_LIMIT_WINDOW_S = 60 * 10  # 10 minutes

# CORS
CORS_ORIGINS = os.environ.get("CORS_ORIGINS", "*").split(",")
