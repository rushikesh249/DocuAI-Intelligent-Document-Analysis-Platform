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


# ─── Private helpers ─────────────────────────────────────────────────────────

def _extract_from_pdf(data: bytes) -> str:
    """Extract text from all pages of a PDF using PyMuPDF."""
    text_parts: list[str] = []
    with fitz.open(stream=data, filetype="pdf") as doc:
        for page in doc:
            # Use "text" parameter explicitly for better text extraction
            page_text = page.get_text("text")
            print(f"[DEBUG] PDF page extracted: {len(page_text)} chars")
            text_parts.append(page_text)
    full_text = "\n".join(text_parts).strip()
    print(f"[DEBUG] Total PDF text: {len(full_text)} chars")
    return full_text


def _extract_from_docx(data: bytes) -> str:
    """Extract text from a DOCX file using python-docx."""
    doc = Document(BytesIO(data))
    paragraphs = [para.text for para in doc.paragraphs]
    full_text = "\n".join(paragraphs).strip()
    print(f"[DEBUG] DOCX text extracted: {len(full_text)} chars")
    return full_text


def _extract_from_image(data: bytes) -> str:
    """Run Tesseract OCR on an image file."""
    try:
        import pytesseract
        image = Image.open(BytesIO(data))
        ocr_text = pytesseract.image_to_string(image).strip()
        print(f"[DEBUG] OCR text extracted: {len(ocr_text)} chars")
        return ocr_text
    except Exception as exc:
        logger.error("Tesseract OCR failed: %s", exc, exc_info=True)
        return ""
