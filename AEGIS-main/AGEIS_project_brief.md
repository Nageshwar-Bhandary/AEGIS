# AGEIS — Project Brief for AI-Assisted Development

## What This Document Is
This is a context file for an AI coding assistant to understand the full scope of the AGEIS project before generating code, folder structure, or implementation plans. Read this fully before suggesting any architecture.

---

## One-Line Summary

AGEIS is an Android application that analyzes uploaded phone call recordings using hybrid NLP and voice deepfake detection to identify digital arrest scams — a major and rapidly growing Indian cybercrime — before the victim transfers money. Entirely offline, no data leaves the device.

---

## The Problem

Digital arrest scams involve a caller impersonating a government official (CBI, TRAI, ED, Police) who convinces a victim they are under investigation, isolates them psychologically, and demands a UPI payment. India lost approximately ₹1,900 crore across 90,000 cases in 2024, with cases tripling since 2022. No existing tool (Truecaller, Google fake call detection, antivirus apps) analyzes conversation content combined with voice authenticity for this specific scam pattern in Indian languages.

## Constraint That Shapes Everything

Android 10+ blocks third-party apps from accessing live call audio. This is a hard OS restriction with no workaround. Therefore the app cannot do real-time in-call detection. Instead: user records the call using their phone's built-in recorder (Samsung, Xiaomi, etc. all have this), then shares the recording to AGEIS via Android's native Share Intent, or uploads it manually via file picker. All analysis happens after the call, before the user acts on any payment demand.

## Privacy Requirement

All processing must happen on-device. No audio, transcript, or personal data is transmitted to any server at any point. This is both a legal necessity (India's DPDP Act 2023) and a core design principle — must be enforced in every module.

---

## System Architecture — High Level

```
User shares/uploads call recording
        ↓
Audio Preprocessing (convert to 16kHz mono WAV, normalize)
        ↓
Speech-to-Text — Whisper.cpp (offline, handles Hindi-English code-switching)
        ↓
        ├──────────────────────┬──────────────────────┐
        ↓                      ↓                      
CONVERSATION ANALYSIS     VOICE DEEPFAKE ANALYSIS
        ↓                      ↓
Layer 1: Keyword rules    Feature extraction (librosa:
(hardcoded dictionary)    MFCC, spectral centroid, ZCR)
        ↓                      ↓
Layer 2: TF-IDF +          CNN classifier (TensorFlow Lite)
Random Forest classifier   trained on ASVspoof 2021 +
(trained on our dataset)   Indian voice sample extension
        ↓                      ↓
Layer 3: NER (spaCy) —
extracts agency/role/
urgency entities
        ↓                      ↓
        └──────────┬───────────┘
                    ↓
        Risk Score Fusion Engine
        (Conversation 60% + Voice 40%)
                    ↓
        Explainable Risk Report
        (0-100 score + reasons + timestamps)
                    ↓
        User Action Screen
        (Report to Cybercrime / Alert Family / Save)
```

---

## Two Modules in Detail

### Module 1 — Conversation Analysis

**Purpose:** Detect digital arrest scam language patterns in the call transcript.

**Layer 1 — Rule-based keyword detection**
Fast, deterministic, catches obvious cases instantly. Five manipulation categories:
- Authority impersonation (CBI, TRAI, ED, Police, RBI, Narcotics, Supreme Court)
- Urgency language (arrest, warrant, immediately, turant, 2 ghante mein)
- Isolation tactics (kisi ko mat batana, confidential, don't tell anyone)
- Threat language (case file, criminal record, jail)
- Payment demand (transfer karo, security deposit, bail amount)

**Layer 2 — TF-IDF + Random Forest classifier**
Trained on the KavachScam-18K dataset (see Dataset section). Uses ngram_range=(1,3) to capture phrases, not just single words. Chosen over BERT deliberately — BERT is too heavy for mobile, struggles with Hinglish code-switching, and is a debugging black box. TF-IDF + Random Forest is fast, explainable (can show which tokens drove the prediction), and works well with a dataset in the low thousands.

**Layer 3 — Named Entity Recognition (spaCy)**
Extracts which specific authority/organization was impersonated and structures this for the explainability report. Not a full RAG system — simple entity extraction against a known scammer-entity dictionary is sufficient and much lighter weight.

### Module 2 — Voice Deepfake Detection

**Purpose:** Detect whether the caller's voice is human or AI-generated (voice cloning).

**Pipeline:**
1. Extract MFCC, spectral centroid, spectral rolloff, and zero-crossing rate using librosa
2. Feed feature matrix into a CNN (not LSTM — CNN on MFCC "images" is the proven, standard approach for this task)
3. Output: probability that the voice is synthetic

**Trigger logic:** This module only runs when the conversation module flags a recording as suspicious or uncertain — not on every upload. Saves compute and battery.

---

## Dataset — This Is a Core Deliverable, Not Just Preprocessing

### KavachScam-18K (our original contribution — must be built from scratch)

No public dataset of digital arrest scam conversations exists anywhere. Building this dataset is itself a research contribution.

**Structure:** ~18,000 labeled sentences (scoped down to Hindi + English only for the current phase — Kannada and other languages are future scope, not current scope).

**Labels per sentence (multi-label binary):**
```
authority_impersonation: 0/1
urgency: 0/1
isolation: 0/1
threat: 0/1
payment_demand: 0/1
is_scam: 0/1
language: hindi / english / hinglish
```

**Sourcing plan:**
- Real scam scripts transcribed from YouTube awareness videos, Indian news archives, cybercrime.gov.in materials
- Legitimate/benign conversation samples from bank helplines, IRCTC customer service, normal calls (negative class)
- Augmentation: paraphrasing via LLM, controlled synthetic generation via LLM (clearly labeled as synthetic in metadata)

**Split:** 70% train / 15% validation / 15% test

### ASVspoof 2021 + Indian Extension (voice dataset)

- Base: ASVspoof 2021 (public, ~25,000 labeled real/fake audio samples, download via Kaggle)
- Extension: ~200 Indian-language voice samples — real recordings by the team + AI-cloned versions of the same speakers (via ElevenLabs free tier) — added specifically to address the documented research gap that voice deepfake detectors are trained almost entirely on English/Western voices and underperform on Indian voices

---

## Research Gap This Project Addresses

No existing system combines conversation-based NLP detection and voice-deepfake analysis into one mobile-deployable, India-specific, offline tool.

- Truecaller flags only known spam numbers, no content analysis
- Google's Pixel fake-call detector checks voice only, no conversation analysis, Pixel-exclusive
- Published vishing NLP models (VishGuard, S2S-SED) are English-only
- Best published vishing ML accuracy is 70.83% (Olubunmi & Misra, 2025) — inadequate for deployment
- ASVspoof-based deepfake detectors have a documented gap in Indian-language coverage
- No labeled Hindi/English digital-arrest-scam dataset exists

This project's target: beat the 70.83% baseline specifically on this scam type by using a hybrid rule+ML approach tuned to a predictable scam script, and be the first to fuse both signal types offline on a phone.

---

## Tech Stack

| Layer | Technology | Notes |
|---|---|---|
| Mobile app | React Native | Team already knows React |
| Speech-to-text | Whisper.cpp (whisper-small, ~150MB) | Offline, better Hinglish handling than Vosk |
| Conversation ML | scikit-learn (TF-IDF + Random Forest) | Not BERT — deliberate choice, see above |
| NER | spaCy + custom entity dictionary | Lightweight, offline |
| Voice deepfake ML | TensorFlow / Keras CNN → exported to TensorFlow Lite | Runs on-device |
| Audio feature extraction | librosa | MFCC, spectral centroid, ZCR |
| Local storage | SQLite / AsyncStorage | Stores report history locally only |
| Training environment | Google Colab (free GPU) | Models exported and bundled into the app |
| Optional backend | Node.js + MongoDB | Only for non-sensitive things like scam-pattern updates — never audio/transcripts |

---

## Known Limitations (state these honestly, do not hide them)

1. Cannot access live call audio on Android 10+ — post-call recording only, by design
2. Transcription accuracy drops on compressed/noisy phone call audio vs clean studio audio
3. Hinglish code-switching reduces ASR accuracy by a documented 30-50% WER relative to monolingual speech
4. Voice deepfake detection accuracy will be lower on real compressed call audio (~75-80%) than on the clean ASVspoof benchmark (~88-92%)
5. Minimum recording length of ~60-90 seconds recommended for reliable classification
6. Current scope is Hindi + English only; other Indian languages are future work

---

## What NOT To Suggest

- Do not suggest BERT/IndicBERT/transformer fine-tuning as the primary conversation model — this was already tried and explicitly rejected due to poor Hinglish performance, mobile weight, and small-dataset instability
- Do not suggest real-time in-call audio capture — this is technically blocked on modern Android
- Do not suggest sending audio/transcripts to a cloud server for processing — violates the core privacy design
- Do not suggest RAG for scam detection — this is a classification problem, not a retrieval/QA problem; NER + classifier is the correct tool
- Do not suggest starting with Kannada/multilingual support — current phase is Hindi + English only

---

## Immediate Next Step (Where To Start Building)

Phase 1 (Month 1) priority: dataset collection and labeling pipeline for KavachScam-18K. Nothing else should be built before this exists, since the ML training in Phase 2 depends entirely on it. Suggested first deliverable from the AI tool: a labeling interface / CSV schema + a script to ingest raw transcript text and apply the label schema above.

## Additional Feature — Evidence Report Generation (Month 5, non-core)

When risk score ≥ 75, generate a PDF evidence report containing 
call metadata, risk breakdown, flagged transcript excerpts with 
timestamps, and voice authenticity result. This is NOT automatic 
FIR filing — it produces a document the user can attach when 
manually filing a complaint at cybercrime.gov.in. Use reportlab 
(Python) or a React Native PDF library. Effort: 2-3 days, treat 
as a Month 5 polish feature, not a core module.

Optional additional features (only if time permits after core 
is done): family alert via SMS/WhatsApp share intent when risk 
is HIGH, local device-only scam number lookup, history screen 
of past analyzed calls. Do not build video call analysis, 
real-time detection, or automatic legal filing — these are 
explicitly future scope, not current phase.
