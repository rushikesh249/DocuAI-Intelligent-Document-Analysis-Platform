"""
Validation service — ensures the final response matches the strict HCL schema.

Expected shape after postprocessing:
{
    "summary": "<string>",
    "entities": {
        "names": [<strings>],
        "organizations": [<strings>],
        "dates": [<strings>],
        "amounts": [<strings>]
    },
    "sentiment": "Positive" | "Neutral" | "Negative"
}

If the response is structurally invalid, a safe fallback is returned instead.
"""

import logging
from app.utils.helpers import get_fallback

logger = logging.getLogger("doc_analysis")


def validate_response(data: dict) -> dict:
    """
    Validate that *data* conforms to the required response schema.
    Returns the validated dict or the safe fallback.
    """
    try:
        # ── Summary must be a string ────────────────────────────────────────
        if not isinstance(data.get("summary"), str):
            raise ValueError("summary must be a string")

        # ── Entities must be a dict with the 4 required list fields ─────────
        entities = data.get("entities")
        if not isinstance(entities, dict):
            raise ValueError("entities must be a dict")

        for field in ("names", "organizations", "dates", "amounts"):
            if field not in entities or not isinstance(entities[field], list):
                raise ValueError(f"entities.{field} must be a list")

        # ── Sentiment must be a capitalised string ──────────────────────────
        sentiment = data.get("sentiment")
        if not isinstance(sentiment, str):
            raise ValueError("sentiment must be a string")

        label = sentiment.strip().capitalize()
        if label not in ("Positive", "Negative", "Neutral"):
            raise ValueError(f"sentiment value invalid: {label}")
        data["sentiment"] = label

        # ── Rebuild in strict key order ─────────────────────────────────────
        validated: dict = {
            "summary": data["summary"],
            "entities": entities,
            "sentiment": data["sentiment"],
        }

        logger.info("Response validation passed")
        return validated

    except Exception as exc:
        logger.error("Response validation failed: %s — using fallback", exc)
        return get_fallback()
