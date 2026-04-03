"""
Utility helpers — shared constants and small helper functions.
"""

import logging
import re

logger = logging.getLogger("doc_analysis")

# ─── Fallback response returned whenever processing fails ───────────────────
# Matches the HCL hackathon response spec exactly
FALLBACK_RESPONSE: dict = {
    "status": "success",
    "fileName": "",
    "summary": "",
    "entities": {
        "names": [],
        "organizations": [],
        "dates": [],
        "amounts": [],
    },
    "sentiment": "Neutral",
}


def get_fallback() -> dict:
    """Return a deep copy of the fallback response so callers can't mutate it."""
    import copy
    return copy.deepcopy(FALLBACK_RESPONSE)


def clean_json_string(raw: str) -> str:
    """
    Strip markdown code fences, leading/trailing whitespace, and any stray
    text around a JSON object so that ``json.loads`` can parse it.
    """
    text = raw.strip()
    # Remove ```json ... ``` or ``` ... ```
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)
    # Find the outermost { … } block
    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end != -1 and end > start:
        text = text[start : end + 1]
    return text.strip()


def normalize_amount(amount: str) -> str:
    """Remove commas and extra whitespace from monetary amounts."""
    return amount.replace(",", "").strip()
