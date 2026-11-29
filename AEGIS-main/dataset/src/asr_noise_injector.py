"""
ASR Noise and Conversational Disfluency Injector
Simulates real Whisper.cpp / on-device ASR transcription artifacts:
- Hinglish phonetic spelling variations (e.g. 'police' -> 'pulis', 'warrant' -> 'varant')
- Speech fillers ('haan suniye', 'matlab', 'dekhie', 'sir ji', 'arre')
- Removal/inconsistency of punctuation and capitalization
- Dropped or repeated syllables common in telephony compressed audio
"""

import random
import re

PHONETIC_REPLACEMENTS = [
    (r"\bpolice\b", "pulis"),
    (r"\bwarrant\b", "varant"),
    (r"\baadhaar\b", "adhar"),
    (r"\baccount\b", "accont"),
    (r"\bconfidential\b", "confidenshal"),
    (r"\bvideo\b", "vidio"),
    (r"\bcustoms\b", "kastams"),
    (r"\bclearance\b", "clearnce"),
    (r"\bturant\b", "turnt"),
    (r"\bimmediate\b", "immidiate"),
    (r"\btransfer\b", "transefer"),
    (r"\bdepartment\b", "deprtmnt"),
]

CONVERSATIONAL_FILLERS_START = [
    "haan suno, ",
    "dekhie sir, ",
    "hello awaz aa rahi hai? ",
    "arre suniye dhyan se, ",
    "sir baat ko samajhiye, ",
    "yes listen carefully, ",
    "namaste sir, ",
]

CONVERSATIONAL_FILLERS_MID = [
    " matlab ",
    " aap samajh rahe hain na, ",
    " right now, ",
    " baat suniye, ",
    " actually, ",
]


def inject_asr_artifacts(text: str, noise_level: float = 0.4) -> str:
    """
    Applies realistic speech recognition noise and colloquial speech traits.
    noise_level: probability of applying various transforms (0.0 to 1.0)
    """
    res = text

    # 1. Phonetic variations
    if random.random() < noise_level:
        pattern, repl = random.choice(PHONETIC_REPLACEMENTS)
        res = re.sub(pattern, repl, res, flags=re.IGNORECASE)

    # 2. Conversational fillers at start
    if random.random() < (noise_level * 0.7):
        filler = random.choice(CONVERSATIONAL_FILLERS_START)
        res = filler + res[0].lower() + res[1:]

    # 3. Conversational fillers in middle
    if random.random() < (noise_level * 0.5):
        words = res.split()
        if len(words) > 6:
            mid_idx = random.randint(3, len(words) - 3)
            words.insert(mid_idx, random.choice(CONVERSATIONAL_FILLERS_MID).strip())
            res = " ".join(words)

    # 4. Telephony punctuation / casing degradation (simulating raw ASR transcript)
    if random.random() < noise_level:
        # Strip trailing punctuation
        res = res.rstrip(".?! ")
        # Lowercase randomly or completely
        if random.random() < 0.4:
            res = res.lower()

    return res.strip()
