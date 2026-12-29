import os
import secrets
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")


class Config:
    SECRET_KEY = os.getenv("FLASK_SECRET_KEY") or secrets.token_hex(32)
    SUPABASE_URL = (os.getenv("SUPABASE_URL") or "").rstrip("/")
    SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY") or ""
    SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or ""
    ADMIN_EMAIL = (os.getenv("ADMIN_EMAIL") or "rekhaganesh2008@gmail.com").strip().lower()
    ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD") or "rekha"
    RESEND_API_KEY = os.getenv("RESEND_API_KEY") or ""
    RESEND_FROM_EMAIL = os.getenv("RESEND_FROM_EMAIL") or "Grammar Quest <onboarding@resend.dev>"
    SMTP_HOST = os.getenv("SMTP_HOST") or "smtp.gmail.com"
    SMTP_PORT = int(os.getenv("SMTP_PORT") or "465")
    SMTP_USER = (os.getenv("SMTP_USER") or "").strip()
    SMTP_APP_PASSWORD = (os.getenv("SMTP_APP_PASSWORD") or "").replace(" ", "")
    SMTP_FROM_EMAIL = os.getenv("SMTP_FROM_EMAIL") or SMTP_USER
    SQLITE_PATH = BASE_DIR / "data" / "grammar_quest.db"
    CONTENT_PATH = BASE_DIR / "data" / "content.json"
    MODEL_PATH = BASE_DIR / "models" / "grammar_model.pkl"
    METRICS_PATH = BASE_DIR / "models" / "metrics.json"

    @classmethod
    def email_provider(cls) -> str:
        if cls.RESEND_API_KEY:
            return "resend"
        if cls.SMTP_USER and cls.SMTP_APP_PASSWORD:
            return "smtp"
        return "none"

    @classmethod
    def supabase_enabled(cls) -> bool:
        return bool(
            cls.SUPABASE_URL
            and cls.SUPABASE_ANON_KEY
            and "your-project-ref" not in cls.SUPABASE_URL
            and "your-supabase-anon" not in cls.SUPABASE_ANON_KEY
        )
