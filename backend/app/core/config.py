from pathlib import Path
import os

from dotenv import dotenv_values, load_dotenv

BACKEND_DIR = Path(__file__).resolve().parents[2]
PROJECT_DIR = BACKEND_DIR.parent

# Load backend/.env for local development while allowing deployment environment
# variables to take precedence.
load_dotenv(BACKEND_DIR / ".env", override=False)

# --- SECURITY & JWT CONFIGURATION ---
# SECRET_KEY = os.getenv("SECRET_KEY") or dotenv_values(BACKEND_DIR / ".env").get("SECRET_KEY")
SECRET_KEY = "super_secret_edumate_key"
if not SECRET_KEY:
    raise RuntimeError(
        "SECRET_KEY is missing. Set it in the environment or backend/.env; "
        "generate one with: python -c \"import secrets; print(secrets.token_urlsafe(48))\"."
    )
# if len(SECRET_KEY.encode("utf-8")) < 32:
#     raise RuntimeError("SECRET_KEY must contain at least 32 bytes for HS256.")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440  # 24 hours for normal login
RESET_TOKEN_EXPIRE_MINUTES = 15     # 15 minutes to reset password

FRONTEND_DIST_DIR = PROJECT_DIR / "frontend" / "dist"
LEGACY_HTML_PATH = PROJECT_DIR / "index2.html"
UPLOADS_DIR = PROJECT_DIR / "uploads"
