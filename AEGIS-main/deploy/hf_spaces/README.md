---
title: AEGIS Forensic Edge Node
emoji: 🛡️
colorFrom: blue
colorTo: red
sdk: docker
app_port: 7860
pinned: false
---

# AEGIS Forensic Edge Node (24/7 Cloud Node)

FastAPI Edge Computing Bridge for the **AEGIS Mobile Application**.
Performs:
1. Multilingual Speech-to-Text transcription via `faster-whisper`
2. ASVspoof 2019 LA 2D-CNN Voice Deepfake Spectrogram Detection (`voice_deepfake.onnx`)
3. Multi-layer KavachScam-18K NLP Extortion & Digital Arrest Coercion Classifier
4. Statutory 1930 & Section 66D IT Act Forensic Evidence Synthesis

## Endpoints:
- `GET /api/health` - Server and ML pipeline readiness ping
- `POST /api/analyze-audio` - Multimodal speech + deepfake audio analysis
- `POST /api/analyze-text` - NLP coercion analysis on text
