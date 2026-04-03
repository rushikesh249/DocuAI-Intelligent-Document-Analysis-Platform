"""
Application configuration — loads environment variables via python-dotenv.
"""

import os
import logging
from pathlib import Path
from dotenv import load_dotenv

logger = logging.getLogger("doc_analysis")

# Resolve path to .env file at the project root
BASE_DIR = Path(__file__).resolve().parent.parent.parent
env_path = BASE_DIR / ".env"
load_dotenv(dotenv_path=env_path)

# ─── REQUIRED API KEYS ────────────────────────────────────────────────

# API key required in x-api-key header for authentication
API_KEY: str = os.getenv("API_KEY", "").strip()

# Groq API key for AI processing
GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "").strip()

logger.info(f"Loaded API_KEY (masked): {'*' * len(API_KEY) if API_KEY else 'None'}")
logger.info(f"Loaded GROQ_API_KEY (masked): {'*' * len(GROQ_API_KEY) if GROQ_API_KEY else 'None'}")

# ─── OPTIONAL ─────────────────────────────────────────────────────────

GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "").strip()
GOOGLE_VISION_KEY: str = os.getenv("GOOGLE_VISION_KEY", "").strip()

# ─── FILE TYPE MAPPING (HCL spec: fileType → content-type) ───────────

FILETYPE_TO_CONTENT_TYPE: dict[str, str] = {
    "pdf": "application/pdf",
    "docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "image": "image/png",
    "jpg": "image/jpeg",
    "jpeg": "image/jpeg",
    "png": "image/png",
    "tiff": "image/tiff",
}

ALLOWED_CONTENT_TYPES: list[str] = list(set(FILETYPE_TO_CONTENT_TYPE.values()))

MIN_TEXT_LENGTH: int = 50

# ─── AI CONFIG ──────────────────────────────────────────────────────

AI_TIMEOUT_SECONDS: int = 15
AI_MAX_RETRIES: int = 1