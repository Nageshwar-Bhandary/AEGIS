"""
Test Inference Script for AEGIS Scam NLP Engine (Multi-Layer Hybrid)
Tests the complete 3-layer architecture:
  1. Layer 1: Deterministic Rules & Keyword Extraction
  2. Layer 2: TF-IDF + Random Forest Classifier
  3. Layer 3: Archetype Classifier
  4. Layer 4: Calibrated Risk Score Fusion
"""

import sys
import os
import warnings

warnings.filterwarnings("ignore")

if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8")

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
from ml_pipeline.nlp_model.inference_engine import AGEISNLPAnalyzer

def run_tests():
    analyzer = AGEISNLPAnalyzer()
    
    test_sentences = [
        "Aapka parcel Mumbai airport par hold hai jisme 140 gram MDMA drugs mile hain, turant video call par aayein varna non-bailable arrest warrant issue hoga.",
        "Mummy hospital me admit hai urgently ICU deposit ke liye 15,000 rupaye GPay kar do please.",
        "TRAI notice: Aapke Aadhaar par 9 illegal SIM cards chal rahe hain jinhe 2 ghante me suspend kiya ja raha hai.",
        "Hello bhaiya, Zomato delivery partner bol raha hu, main building ke gate par khada hu OTP bata dijiye.",
        "Transfer Rs 45 lakh to Supreme Court certified RBI forensic escrow account for verification within 30 minutes to unfreeze your accounts."
    ]

    print("=" * 80)
    print("   AEGIS MULTI-LAYER HYBRID INFERENCE RESULTS (RULES + ML + ARCHETYPE)")
    print("=" * 80)

    for idx, text in enumerate(test_sentences):
        res = analyzer.analyze(text)
        status_icon = "🚨 SCAM FLAGGED" if res["is_scam"] else "✅ SAFE / BENIGN"
        
        print(f"\n[{idx+1}] Text: \"{text}\"")
        print(f"    Status     : {status_icon} [{res['severity']}]")
        print(f"    Fused Risk : {res['risk_score']}%  (ML Model: {res['ml_probability']}%, Rule Score: {res['rule_score']}%)")
        print(f"    Archetype  : {res['archetype']}")
        
        # Show triggered manipulation layers
        active_signals = [k for k, v in res["signals"].items() if v]
        print(f"    Active Cues: {', '.join(active_signals) if active_signals else 'None'}")
        
        # Show detected keywords
        keywords = {k: v for k, v in res["matched_keywords"].items() if v}
        if keywords:
            print(f"    Keywords   : {keywords}")

if __name__ == "__main__":
    run_tests()
