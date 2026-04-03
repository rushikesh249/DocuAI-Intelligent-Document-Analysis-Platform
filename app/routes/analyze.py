"""
POST /api/document-analyze — main analysis route.

Accepts a JSON body with Base64-encoded file, validates the API key,
extracts text, applies OCR fallback if needed, calls Groq AI,
post-processes, validates, and returns the strict JSON response
matching the HCL hackathon specification.
"""

import base64
import logging

from fastapi import APIRouter, Header, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from app.config.settings import API_KEY, FILETYPE_TO_CONTENT_TYPE, MIN_TEXT_LENGTH
from app.services.parser import extract_text
from app.services.ocr import vision_ocr
from app.services.ai import analyze_with_groq
from app.services.postprocess import postprocess
from app.services.validator import validate_response
from app.utils.helpers import get_fallback

logger = logging.getLogger("doc_analysis")

router = APIRouter()


# ─── Request schema (matches HCL spec) ──────────────────────────────────────
class DocumentRequest(BaseModel):
    fileName: str
    fileType: str
    fileBase64: str


@router.post("/api/document-analyze")
async def analyze(
    body: DocumentRequest,
    x_api_key: str = Header(None, alias="x-api-key"),
):
    """
    End-to-end document analysis pipeline.
    Accepts Base64-encoded document in JSON body.
    """
    # ── 1. API key authentication ───────────────────────────────────────────
    safe_api_key = str(API_KEY).strip()
    safe_incoming_key = str(x_api_key).strip() if x_api_key else ""

    if not safe_incoming_key or safe_incoming_key != safe_api_key:
        logger.warning("Auth failed — invalid or missing API key")
        raise HTTPException(status_code=401, detail="Invalid or missing API key")

    # ── 2. File type validation ─────────────────────────────────────────────
    file_type = body.fileType.lower().strip()
    content_type = FILETYPE_TO_CONTENT_TYPE.get(file_type)

    if not content_type:
        return JSONResponse(
            status_code=400,
            content={
                "status": "error",
                "fileName": body.fileName,
                "message": f"Unsupported file type: {file_type}. Allowed: pdf, docx, image",
            },
        )

    try:
        # ── 3. Decode Base64 to raw bytes ───────────────────────────────────
        try:
            file_bytes = base64.b64decode(body.fileBase64)
        except Exception:
            return JSONResponse(
                status_code=400,
                content={
                    "status": "error",
                    "fileName": body.fileName,
                    "message": "Invalid Base64 encoding",
                },
            )

        logger.info("Decoded %d bytes from Base64 for file: %s", len(file_bytes), body.fileName)

        # ── 4. Extract text ─────────────────────────────────────────────────
        text = await extract_text(file_bytes, content_type)
        logger.info("Extracted %d characters of text", len(text))

        # ── 5. OCR fallback for short text ──────────────────────────────────
        if len(text) < MIN_TEXT_LENGTH:
            logger.info("Text too short (%d chars) — trying Vision OCR", len(text))
            text = await vision_ocr(file_bytes)
            logger.info("Vision OCR returned %d characters", len(text))

        # ── 6. If still empty → return fallback ────────────────────────────
        if not text.strip():
            logger.warning("No text could be extracted — returning fallback")
            fallback = get_fallback()
            fallback["fileName"] = body.fileName
            return JSONResponse(content=fallback)

        # ── 7. AI analysis ──────────────────────────────────────────────────
        ai_result = await analyze_with_groq(text)

        # ── 8. Post-processing ──────────────────────────────────────────────
        processed = postprocess(ai_result, text)

        # ── 9. Validation ───────────────────────────────────────────────────
        validated = validate_response(processed)

        # ── 10. Build final response matching HCL spec ──────────────────────
        final_response = {
            "status": "success",
            "fileName": body.fileName,
            "summary": validated.get("summary", ""),
            "entities": validated.get("entities", {
                "names": [],
                "organizations": [],
                "dates": [],
                "amounts": [],
            }),
            "sentiment": validated.get("sentiment", "Neutral"),
        }

        return JSONResponse(content=final_response)

    except HTTPException:
        raise
    except Exception as exc:
        logger.error("Unhandled error in /api/document-analyze: %s", exc, exc_info=True)
        fallback = get_fallback()
        fallback["fileName"] = body.fileName
        return JSONResponse(content=fallback)
