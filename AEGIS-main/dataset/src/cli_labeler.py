"""
Interactive CLI Tool for Ingesting and Tagging Real-World Scam Transcripts.
Allows developers/annotators to quickly paste raw Hinglish sentences,
auto-detects keywords to propose labels, and appends validated records to seed_scams.json.
"""

import json
import os
import sys
from typing import Dict, Any

# Add project root to sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from dataset.schemas.dataset_schema import ScamSample, Archetype, LanguageType, ScriptType


SEED_FILE = "dataset/data/seed_scams.json"


def auto_suggest_labels(text: str) -> Dict[str, Any]:
    """
    Heuristics to pre-fill labels based on known scam keywords.
    """
    lower = text.lower()
    
    auth_words = ["police", "pulis", "cbi", "ed", "trai", "customs", "court", "inspector", "crime branch", "rbi"]
    urg_words = ["turant", "immediately", "2 ghante", "30 minute", "jaldi", "fauran", "urgent"]
    iso_words = ["kisi ko mat batana", "confidential", "secret", "room", "camera", "door band", "disconnect mat"]
    thr_words = ["arrest", "warrant", "varant", "jail", "fir", "custody", "illegal", "drugs", "narcotics", "seize"]
    pay_words = ["transfer", "rtgs", "gpay", "upi", "fine", "deposit", "escrow", "paise", "rupaye", "penalty"]

    is_auth = 1 if any(w in lower for w in auth_words) else 0
    is_urg = 1 if any(w in lower for w in urg_words) else 0
    is_iso = 1 if any(w in lower for w in iso_words) else 0
    is_thr = 1 if any(w in lower for w in thr_words) else 0
    is_pay = 1 if any(w in lower for w in pay_words) else 0
    
    # Heuristic for scam
    is_scam = 1 if (is_auth and (is_thr or is_pay or is_iso)) else 0

    return {
        "authority_impersonation": is_auth,
        "urgency": is_urg,
        "isolation": is_iso,
        "threat": is_thr,
        "payment_demand": is_pay,
        "is_scam": is_scam
    }


def main():
    print("=========================================================")
    print("   KAVACHSCAM REAL-WORLD TRANSCRIPT INGESTION TOOL       ")
    print("=========================================================")
    print("Type or paste raw sentences from YouTube stings or FIRs.")
    print("Press Ctrl+C or enter empty line to finish.\n")

    os.makedirs(os.path.dirname(SEED_FILE), exist_ok=True)
    seeds = []
    if os.path.exists(SEED_FILE):
        with open(SEED_FILE, "r", encoding="utf-8") as f:
            seeds = json.load(f)

    while True:
        try:
            text = input("\nEnter Sentence: ").strip()
            if not text:
                break

            sugg = auto_suggest_labels(text)
            print(f"[Suggested Labels]: Scam={sugg['is_scam']} | Auth={sugg['authority_impersonation']} | Urg={sugg['urgency']} | Iso={sugg['isolation']} | Thr={sugg['threat']} | Pay={sugg['payment_demand']}")
            
            confirm = input("Press [Enter] to accept suggestion, or 'e' to edit labels: ").strip()
            if confirm.lower() == 'e':
                sugg["is_scam"] = int(input(f"is_scam (0/1) [{sugg['is_scam']}]: ") or sugg["is_scam"])
                sugg["authority_impersonation"] = int(input(f"authority_impersonation (0/1) [{sugg['authority_impersonation']}]: ") or sugg["authority_impersonation"])
                sugg["urgency"] = int(input(f"urgency (0/1) [{sugg['urgency']}]: ") or sugg["urgency"])
                sugg["isolation"] = int(input(f"isolation (0/1) [{sugg['isolation']}]: ") or sugg["isolation"])
                sugg["threat"] = int(input(f"threat (0/1) [{sugg['threat']}]: ") or sugg["threat"])
                sugg["payment_demand"] = int(input(f"payment_demand (0/1) [{sugg['payment_demand']}]: ") or sugg["payment_demand"])

            arch = "police_digital_arrest" if sugg["is_scam"] else "benign_general_call"
            new_id = f"MANUAL_{len(seeds)+1:04d}"
            record = {
                "id": new_id,
                "text": text,
                "language": "hinglish",
                "script": "latin",
                "scam_archetype": arch,
                "authority_impersonation": sugg["authority_impersonation"],
                "urgency": sugg["urgency"],
                "isolation": sugg["isolation"],
                "threat": sugg["threat"],
                "payment_demand": sugg["payment_demand"],
                "is_scam": sugg["is_scam"],
                "source": "real_transcript"
            }

            # Validate
            ScamSample(**record)
            seeds.append(record)
            print(f"[+] Saved sample {new_id} successfully!")

        except KeyboardInterrupt:
            break
        except Exception as err:
            print(f"[!] Error: {err}")

    with open(SEED_FILE, "w", encoding="utf-8") as f:
        json.dump(seeds, f, indent=2, ensure_ascii=False)
    print(f"\n[Done] Saved {len(seeds)} total seed samples to '{SEED_FILE}'.")


if __name__ == "__main__":
    main()
