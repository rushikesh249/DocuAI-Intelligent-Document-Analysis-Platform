"""
OCR fallback service — uses Google Cloud Vision API when local extraction
produces fewer than MIN_TEXT_LENGTH characters.
"""

import base64
import logging

import httpx

from app.config.settings import GOOGLE_VISION_KEY

logger = logging.getLogger("doc_analysis")

VISION_API_URL = (
    "https://vision.googleapis.com/v1/images:annotate"
)


async def vision_ocr(image_bytes: bytes) -> str:
    """
    Call Google Cloud Vision TEXT_DETECTION on raw image bytes.
    Returns the extracted text or an empty string on failure.
    """
    if not GOOGLE_VISION_KEY:
        logger.warning("GOOGLE_VISION_KEY not set — skipping Vision OCR")
        return ""

    encoded = base64.b64encode(image_bytes).decode("utf-8")
    payload = {
        "requests": [
            {
                "image": {"content": encoded},
                "features": [{"type": "TEXT_DETECTION"}],
            }
        ]
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(
                VISION_API_URL,
                params={"key": GOOGLE_VISION_KEY},
                json=payload,
            )
            resp.raise_for_status()
            data = resp.json()

        annotations = (
            data.get("responses", [{}])[0]
            .get("textAnnotations", [])
        )
        if annotations:
            return annotations[0].get("description", "").strip()
        return ""
    except Exception as exc:
        logger.error("Google Vision OCR failed: %s", exc, exc_info=True)
        return ""
