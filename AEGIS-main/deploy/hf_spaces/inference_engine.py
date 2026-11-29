"""
AGEIS Complete Hybrid Conversation NLP Engine (Module 1)
Combines:
  Layer 1: Deterministic Rule-Based Manipulation Detection (5 categories)
  Layer 2: Trained TF-IDF (1-3 n-gram) + Random Forest Classifier
  Layer 3: 10-Class Scam Archetype Classification
  Fusion: Calibrated Risk Score Engine & Explainable Signals
"""

import os
import re
import json
import joblib
from typing import Dict, Any, List

MODEL_DIR = os.path.join(os.path.dirname(__file__), "..", "models")

# ==================== LAYER 1: RULE-BASED DICTIONARY ====================

AUTHORITY_PATTERNS = [
    r"\b(cbi|ed|trai|rbi|customs|police|interpol|narcotics|ncb|dot|crime branch|special cell|cid)\b",
    r"\b(supreme court|high court|magistrate|cyber cell|enforcement directorate)\b",
    r"\b(inspector|acp|dcp|superintendent|investigating officer|io|judge)\b"
]

URGENCY_PATTERNS = [
    r"\b(turant|fauran|jaldi|immediately|urgent|emergency|right now|abhi ke abhi)\b",
    r"\b(\d+\s*(minute|ghante|hours|mins)\s*(ke andar|mein|within)?)\b",
    r"\b(before \d+\s*(pm|am)|non-bailable|deadline)\b"
]

ISOLATION_PATTERNS = [
    r"\b(digital arrest|virtual arrest|video remand)\b",
    r"\b(room (band|lock)|darwaza (band|lock)|akele (baitho|rahiye))\b",
    r"\b(kisi ko (mat batana|nahi batana)|do not tell anyone|confidential inquiry)\b",
    r"\b(camera on (rakho|rakhein)|disconnect mat (karna|kijiye))\b"
]

THREAT_PATTERNS = [
    r"\b(arrest warrant|non-bailable warrant|nbw|fir lodge|custody)\b",
    r"\b(account (freeze|seize|block)|assets freeze|jail jayenge|remand)\b",
    r"\b(encounter squad|raid squad|physical verification team|contraband|mdma|drugs)\b",
    r"\b(section 420|pmla|ndps|it act|money laundering)\b"
]

PAYMENT_PATTERNS = [
    r"\b(rbi (escrow|clearing|verification|treasury|safe))\b",
    r"\b(escrow account|forensic (audit|account)|security deposit|bail (amount|bond))\b",
    r"\b(transfer (karo|kijiye|karna)|rtgs|imps|deposit karo|refund ho jayega)\b",
    r"\b(unfreeze your accounts?|innocence certificate|clearance slip)\b"
]

def extract_rule_signals(text: str) -> Dict[str, Any]:
    text_lower = text.lower()
    
    auth_matches = [m.group(0) for p in AUTHORITY_PATTERNS for m in re.finditer(p, text_lower)]
    urg_matches = [m.group(0) for p in URGENCY_PATTERNS for m in re.finditer(p, text_lower)]
    iso_matches = [m.group(0) for p in ISOLATION_PATTERNS for m in re.finditer(p, text_lower)]
    thr_matches = [m.group(0) for p in THREAT_PATTERNS for m in re.finditer(p, text_lower)]
    pay_matches = [m.group(0) for p in PAYMENT_PATTERNS for m in re.finditer(p, text_lower)]

    signals = {
        "authority": len(auth_matches) > 0,
        "urgency": len(urg_matches) > 0,
        "isolation": len(iso_matches) > 0,
        "threat": len(thr_matches) > 0,
        "payment_demand": len(pay_matches) > 0,
        "detected_entities": {
            "authority": list(set(auth_matches)),
            "urgency": list(set(urg_matches)),
            "isolation": list(set(iso_matches)),
            "threat": list(set(thr_matches)),
            "payment": list(set(pay_matches)),
        }
    }
    
    # Calculate rule manipulation score (0 to 1.0)
    rule_score = (
        (0.25 if signals["authority"] else 0.0) +
        (0.15 if signals["urgency"] else 0.0) +
        (0.25 if signals["isolation"] else 0.0) +
        (0.20 if signals["threat"] else 0.0) +
        (0.35 if signals["payment_demand"] else 0.0)
    )
    # High-risk scam combo: Authority + Payment Demand OR Authority + Isolation
    if (signals["authority"] and signals["payment_demand"]) or (signals["authority"] and signals["isolation"]):
        rule_score = max(rule_score, 0.85)

    signals["rule_score"] = min(1.0, rule_score)
    return signals


# ==================== HYBRID INFERENCE ENGINE ====================

class AGEISNLPAnalyzer:
    def __init__(self, model_dir: str = MODEL_DIR):
        self.model_dir = model_dir
        self.vectorizer = None
        self.rf_model = None
        self.arch_model = None
        self.metadata = {}
        self._load_artifacts()

    def _load_artifacts(self):
        vec_path = os.path.join(self.model_dir, "tfidf_vectorizer.joblib")
        rf_path = os.path.join(self.model_dir, "scam_rf_model.joblib")
        arch_path = os.path.join(self.model_dir, "archetype_model.joblib")
        meta_path = os.path.join(self.model_dir, "model_metadata.json")

        if os.path.exists(vec_path) and os.path.exists(rf_path):
            self.vectorizer = joblib.load(vec_path)
            self.rf_model = joblib.load(rf_path)
            if os.path.exists(arch_path):
                self.arch_model = joblib.load(arch_path)
            if os.path.exists(meta_path):
                with open(meta_path, "r", encoding="utf-8") as f:
                    self.metadata = json.load(f)

    def analyze(self, text: str) -> Dict[str, Any]:
        # Guard: If audio has no words, silence, or minimal text
        cleaned = text.strip() if text else ""
        if not cleaned or len(cleaned.split()) < 2:
            return {
                "text": text,
                "is_scam": False,
                "risk_score": 5.0,
                "severity": "SAFE / BENIGN",
                "archetype": "benign_music_or_silence",
                "ml_probability": 5.0,
                "rule_score": 0.0,
                "signals": {
                    "authority_impersonation": False,
                    "urgency_pressure": False,
                    "isolation_tactics": False,
                    "threat_language": False,
                    "payment_demand": False,
                },
                "matched_keywords": {
                    "authority": [],
                    "urgency": [],
                    "isolation": [],
                    "threat": [],
                    "payment": [],
                },
            }

        # 1. Layer 1: Rule-based signals
        rule_info = extract_rule_signals(cleaned)
        
        # 2. Layer 2: Machine Learning TF-IDF + Random Forest
        rf_prob = 0.05
        archetype = "benign_general_dialogue"
        if self.vectorizer and self.rf_model:
            features = self.vectorizer.transform([cleaned])
            # If no vocabulary words were matched (e.g. music, ringtone, lyrics), text is benign
            if features.nnz == 0:
                rf_prob = 0.05
                archetype = "benign_music_or_ambient"
            else:
                rf_prob = float(self.rf_model.predict_proba(features)[0][1])
                # 3. Layer 3: Archetype Prediction
                if self.arch_model and "archetypes" in self.metadata:
                    arch_id = self.arch_model.predict(features)[0]
                    archetype = self.metadata["archetypes"].get(str(arch_id), "unknown")

        is_scam_archetype = not archetype.startswith("benign_")

        # 4. Fusion Engine (Combines Rules, ML Probability, and Archetype Boost)
        if rule_info["rule_score"] == 0.0:
            # When zero scam rules or keywords are present (e.g. music, ringtones, casual chats, ambient audio),
            # prevent raw TF-IDF stopwords (like "the" or "is") from falsely escalating risk.
            fused_score = min(rf_prob * 0.10, 0.08)
            archetype = "benign_general_audio"
            is_scam = False
        else:
            base_fused = (rf_prob * 0.55) + (rule_info["rule_score"] * 0.35)
            if is_scam_archetype and (rule_info["authority"] or rule_info["payment_demand"]):
                # Strong scam signature detected (e.g. RBI Escrow or FedEx drugs)
                fused_score = max(base_fused + 0.15, rule_info["rule_score"])
            elif not is_scam_archetype and not rule_info["authority"]:
                # Strong benign signature (e.g. urgent family medical or delivery)
                fused_score = min(base_fused, rf_prob)
            else:
                fused_score = base_fused
            is_scam = fused_score >= 0.40

        fused_score = max(0.0, min(1.0, fused_score))
        
        # Calibrated risk classification:
        # > 0.45 is flagged as SCAM because true benign calls stay well below 0.25
        is_scam = fused_score >= 0.45

        if fused_score >= 0.70:
            severity = "CRITICAL HIGH RISK"
        elif fused_score >= 0.45:
            severity = "SUSPICIOUS SCAM WARNING"
        else:
            severity = "SAFE / BENIGN"

        return {
            "text": text,
            "is_scam": is_scam,
            "risk_score": round(fused_score * 100, 1),
            "severity": severity,
            "archetype": archetype,
            "ml_probability": round(rf_prob * 100, 1),
            "rule_score": round(rule_info["rule_score"] * 100, 1),
            "signals": {
                "authority_impersonation": rule_info["authority"],
                "urgency_pressure": rule_info["urgency"],
                "isolation_tactics": rule_info["isolation"],
                "threat_language": rule_info["threat"],
                "payment_demand": rule_info["payment_demand"]
            },
            "matched_keywords": rule_info["detected_entities"]
        }
