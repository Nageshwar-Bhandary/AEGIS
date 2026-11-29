"""
AI-Powered Generator using Google Gemini (google-genai / google.generativeai)
Produces nuanced, contextually authentic Indian Hinglish scam and benign sentences
grounded in real digital arrest case studies and sting dialogues.
"""

import os
import json
import random
from typing import List, Dict, Any

try:
    from google import genai
    from google.genai import types
    GENAI_CLIENT_AVAILABLE = True
except ImportError:
    GENAI_CLIENT_AVAILABLE = False


PROMPT_TEMPLATE = """
You are an expert computational linguist and cybersecurity researcher specializing in Indian phone scam detection (Digital Arrest, Vishing, TRAI/FedEx impersonation).
Your goal is to generate HIGH-QUALITY, DIVERSE, AUTHENTIC Hinglish (Hindi written in Roman English alphabet mixed with English and Hindi vocabulary) sentences for an on-device scam detection ML model.

AVOID "AI SLOP":
- Do NOT generate repetitive cookie-cutter sentences.
- Use natural Indian speech patterns, conversational colloquialisms ("arre suno", "aap samajh nahi rahe", "matter serious hai", "ek baat bataiye", "chhanbin chalu hai").
- Include realistic Indian legal & institutional references (CBI, ED, PMLA court, TRAI, Colaba Cyber Cell, Section 420, non-bailable warrant, RBI verification escrow).
- Include BOTH scam dialogues and CRITICAL BENIGN CONTROLS (genuine bank OTP alerts, tenant police verifications, family urgent medical requests, courier delivery calls).

Archetype requested: {archetype}
Language format: Hinglish (Hindi + English code-mixed in Latin alphabet)
Target Count: {count} samples

For each sample, provide a JSON object with:
{{
  "text": "The authentic Hinglish sentence as heard on a phone call",
  "scam_archetype": "{archetype}",
  "authority_impersonation": 0 or 1,
  "urgency": 0 or 1,
  "isolation": 0 or 1,
  "threat": 0 or 1,
  "payment_demand": 0 or 1,
  "is_scam": 0 or 1,
  "language": "hinglish",
  "script": "latin",
  "source": "synthetic_ai"
}}

Respond ONLY with a valid JSON array of {count} objects. No markdown formatting outside the JSON array.
"""


def generate_with_gemini(archetype: str, count: int = 10, api_key: str = None) -> List[Dict[str, Any]]:
    """
    Calls Gemini API to generate rich, context-aware conversational lines.
    """
    key = api_key or os.environ.get("GEMINI_API_KEY")
    if not key:
        print("[WARNING] GEMINI_API_KEY not found. Please export GEMINI_API_KEY or provide as argument.")
        return []

    client = genai.Client(api_key=key)
    prompt = PROMPT_TEMPLATE.format(archetype=archetype, count=count)

    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.9,
                response_mime_type="application/json"
            )
        )
        data = json.loads(response.text)
        if isinstance(data, list):
            return data
        elif isinstance(data, dict) and "samples" in data:
            return data["samples"]
        return []
    except Exception as e:
        print(f"[ERROR] Failed to generate with Gemini: {e}")
        return []
