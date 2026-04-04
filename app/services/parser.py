"""
File parser service — extracts text from PDF, DOCX, and image files.

PDF  → PyMuPDF (fitz)
DOCX → python-docx
Image → pytesseract OCR
"""

import logging
from io import BytesIO

import fitz  # PyMuPDF
from docx import Document
from PIL import Image

logger = logging.getLogger("doc_analysis")


async def extract_text(file_bytes: bytes, content_type: str) -> str:
    """
    Route to the correct parser based on content_type and return the
    extracted text.  Returns an empty string on failure.
    """
    try:
        if content_type == "application/pdf":
            return _extract_from_pdf(file_bytes)
        elif content_type == (
            "application/vnd.openxmlformats-officedocument"
            ".wordprocessingml.document"
        ):
            return _extract_from_docx(file_bytes)
        elif content_type in ("image/png", "image/jpeg"):
            return _extract_from_image(file_bytes)
        else:
            logger.warning("Unsupported content type: %s", content_type)
            return ""
    except Exception as exc:
        logger.error("Text extraction failed: %s", exc, exc_info=True)
        return ""


import shutil
import os

# ─── Tesseract Path Discovery ───────────────────────────────────────────────
# Specifically for Railway/Linux environments where it might not be in PATH
_TESSERACT_CMD = shutil.which("tesseract")
if not _TESSERACT_CMD:
    # Nix store/standard locations
    for _path in [
        "/usr/bin/tesseract", 
        "/usr/local/bin/tesseract", 
        "/nix/var/nix/profiles/default/bin/tesseract",
    ]:
        if os.path.exists(_path):
            _TESSERACT_CMD = _path
            break

if _TESSERACT_CMD:
    import pytesseract
    pytesseract.pytesseract.tesseract_cmd = _TESSERACT_CMD
    logger.info(f"Tesseract binary confirmed at: {_TESSERACT_CMD}")
else:
    logger.error("Tesseract binary NOT FOUND in PATH or common Linux/Nix locations.")

# ─── Private helpers ─────────────────────────────────────────────────────────

def _extract_from_pdf(data: bytes) -> str:
    """Extract text from all pages of a PDF using PyMuPDF."""
    text_parts: list[str] = []
    with fitz.open(stream=data, filetype="pdf") as doc:
        for page in doc:
            page_text = page.get_text("text")
            text_parts.append(page_text)
    full_text = "\n".join(text_parts).strip()
    logger.info("PDF extraction complete: %d chars", len(full_text))
    return full_text


def _extract_from_docx(data: bytes) -> str:
    """Extract text from a DOCX file using python-docx."""
    doc = Document(BytesIO(data))
    paragraphs = [para.text for para in doc.paragraphs]
    full_text = "\n".join(paragraphs).strip()
    logger.info("DOCX extraction complete: %d chars", len(full_text))
    return full_text


def _extract_from_image(data: bytes) -> str:
    """Run Tesseract OCR on an image file."""
    try:
        import pytesseract
        image = Image.open(BytesIO(data))
        ocr_text = pytesseract.image_to_string(image).strip()
        logger.info("OCR extraction complete: %d chars", len(ocr_text))
        return ocr_text
    except Exception as exc:
        logger.error("Tesseract OCR failed: %s", exc, exc_info=True)
        return ""
