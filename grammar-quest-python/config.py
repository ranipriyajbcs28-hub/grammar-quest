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
    RESEND_API_KEY = os.getenv("RESEND_API_KEY") or ""
    RESEND_FROM_EMAIL = os.getenv("RESEND_FROM_EMAIL") or "Grammar Quest <onboarding@resend.dev>"
    SQLITE_PATH = BASE_DIR / "data" / "grammar_quest.db"
    CONTENT_PATH = BASE_DIR / "data" / "content.json"
    MODEL_PATH = BASE_DIR / "models" / "grammar_model.pkl"
    METRICS_PATH = BASE_DIR / "models" / "metrics.json"

    @classmethod
    def supabase_enabled(cls) -> bool:
        return bool(
            cls.SUPABASE_URL
            and cls.SUPABASE_ANON_KEY
            and "your-project-ref" not in cls.SUPABASE_URL
            and "your-supabase-anon" not in cls.SUPABASE_ANON_KEY
        )
