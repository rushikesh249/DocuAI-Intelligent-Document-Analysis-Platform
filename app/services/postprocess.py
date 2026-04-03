"""
Post-processing service — cleans and normalises the raw AI output.

Responsibilities:
  • Deduplicate entity lists
  • Strip whitespace from every entity value
  • Normalise monetary amounts (remove commas)
  • Ensure all entity fields are lists
  • Remove entities that do NOT appear in the original text
  • Flatten sentiment to a capitalised string (HCL spec)
"""

import logging
from app.utils.helpers import normalize_amount

logger = logging.getLogger("doc_analysis")


def postprocess(ai_result: dict, original_text: str) -> dict:
    """
    Clean *ai_result* and return the sanitised dictionary.
    *original_text* is used to verify that extracted entities actually exist
    in the source document.
    """
    entities = ai_result.get("entities", {})
    if not isinstance(entities, dict):
        entities = {}

    # Ensure every expected key is a list
    for key in ("names", "organizations", "dates", "amounts"):
        raw = entities.get(key, [])
        if not isinstance(raw, list):
            raw = [raw] if raw else []
        entities[key] = raw

    lower_text = original_text.lower()

    # ── Clean each entity list ──────────────────────────────────────────────
    for key in ("names", "organizations", "dates"):
        cleaned: list[str] = []
        for item in entities[key]:
            val = str(item).strip()
            if not val:
                continue
            # Only keep entities that actually appear in the original text
            if val.lower() in lower_text:
                cleaned.append(val)
        entities[key] = list(dict.fromkeys(cleaned))  # deduplicate, preserve order

    # ── Amounts get extra normalisation ─────────────────────────────────────
    amounts_cleaned: list[str] = []
    for item in entities.get("amounts", []):
        val = normalize_amount(str(item))
        if not val:
            continue
        # Check that the raw or normalised form appears in the text
        raw_item = str(item).strip()
        if raw_item.lower() in lower_text or val.lower() in lower_text:
            amounts_cleaned.append(val)
    entities["amounts"] = list(dict.fromkeys(amounts_cleaned))

    ai_result["entities"] = entities

    # ── Sentiment — flatten to a capitalised string (HCL spec) ─────────────
    sentiment = ai_result.get("sentiment", {})
    if isinstance(sentiment, dict):
        label = str(sentiment.get("label", "Neutral")).strip()
    elif isinstance(sentiment, str):
        label = sentiment.strip()
    else:
        label = "Neutral"

    # Capitalise: "positive" → "Positive", "NEUTRAL" → "Neutral"
    label_lower = label.lower()
    if label_lower in ("positive", "negative", "neutral"):
        label = label_lower.capitalize()
    else:
        label = "Neutral"

    ai_result["sentiment"] = label  # Now a plain string, not a dict

    # ── Summary — cap at ~300 characters without cutting mid-word ──────────
    summary = str(ai_result.get("summary", "")).strip()
    if len(summary) > 300:
        truncated = summary[:300]
        last_space = truncated.rfind(" ")
        if last_space > 0:
            truncated = truncated[:last_space]
        summary = truncated.rstrip(".,;:!? ") + "..."
    ai_result["summary"] = summary

    # ── Rebuild in strict key order ─────────────────────────────────────────
    ordered: dict = {
        "summary": ai_result["summary"],
        "entities": ai_result["entities"],
        "sentiment": ai_result["sentiment"],
    }
    return ordered
