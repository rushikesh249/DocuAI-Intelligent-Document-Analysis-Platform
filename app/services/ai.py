"""
AI service — sends extracted text to Groq (Mixtral) and returns structured JSON.

Model   : llama-3.1-8b-instant (active & reliable)
Params  : temperature=0 (deterministic)
Timeout : configurable via AI_TIMEOUT_SECONDS
"""

import asyncio
import json
import logging

from groq import Groq

from app.config.settings import GROQ_API_KEY, AI_TIMEOUT_SECONDS
from app.utils.helpers import get_fallback

logger = logging.getLogger("doc_analysis")

# ─── Groq configuration ─────────────────────────────────────────────────────
client = Groq(api_key=GROQ_API_KEY)


async def analyze_with_groq(text: str) -> dict:
    """
    Send *text* to Groq (Mixtral) and parse the structured JSON response.
    Simple, reliable implementation with no complex extraction logic.
    """
    try:
        # Debug: Print text extraction stats
        print(f"[DEBUG] Sending to Groq - Text length: {len(text)} chars")
        if len(text) > 0:
            print(f"[DEBUG] First 300 chars of text:\n{text[:300]}")

        # Run the (synchronous) Groq SDK call in a thread with timeout
        response = await asyncio.wait_for(
            asyncio.to_thread(
                client.chat.completions.create,
                model="llama-3.1-8b-instant",  # Active & reliable model
                messages=[
                    {
                        "role": "user",
                        "content": f"""Return ONLY JSON. No markdown. No explanation.

Text:
{text[:3000]}

Format:
{{
  "summary": "<2-3 sentence summary>",
  "entities": {{
    "names": ["<person names found in text>"],
    "organizations": ["<organization names found in text>"],
    "dates": ["<dates found in text>"],
    "amounts": ["<monetary amounts found in text>"]
  }},
  "sentiment": {{
    "label": "positive | negative | neutral",
    "confidence": <float between 0 and 1>
  }}
}}

You MUST return ONLY valid JSON parseable by json.loads().
"""
                    }
                ],
                temperature=0,
            ),
            timeout=AI_TIMEOUT_SECONDS,
        )

        raw = response.choices[0].message.content
        
        # ======== DEBUG START ========
        print("======== DEBUG START ========")
        print("EXTRACTED TEXT LENGTH:", len(text))
        print("RAW GROQ RESPONSE:", raw)
        print("======== DEBUG END ========")
        
        # Clean JSON - remove markdown and extra text
        cleaned = raw.replace("```json", "").replace("```", "").strip()
        print(f"[DEBUG] Cleaned JSON:\n{cleaned}")
        
        # Parse JSON
        result = json.loads(cleaned)
        
        # ======== DEBUG: PARSED JSON ========
        print("PARSED JSON:", result)
        print(f"[DEBUG] Summary length: {len(result.get('summary', ''))}")
        print(f"[DEBUG] Entities: names={len(result.get('entities', {}).get('names', []))}, "
              f"orgs={len(result.get('entities', {}).get('organizations', []))}")

        logger.info("Groq returned valid JSON successfully")
        return result

    except json.JSONDecodeError as je:
        logger.error("JSON parse error: %s", je)
        print(f"[DEBUG] JSON Decode Error: {je}")
        print(f"[DEBUG] Failed raw response: {raw}")
        return get_fallback()
    except asyncio.TimeoutError:
        logger.error("Groq call timed out")
        print(f"[DEBUG] Timeout Error")
        return get_fallback()
    except Exception as exc:
        logger.error("Groq error: %s", exc, exc_info=True)
        print(f"[DEBUG] General Error: {exc}")
        return get_fallback()
