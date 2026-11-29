# 📦 AGEIS Machine Learning Models Directory

This directory stores the trained machine learning model artifacts for AGEIS. Due to GitHub file size limits, large binaries are hosted on Google Drive.

### 🔗 Download Model Weights:
👉 **[Download Trained Weights from Google Drive](PASTE_GOOGLE_DRIVE_LINK_HERE)**

---

## Files Expected Here After Google Colab Training:

When you run the notebook `ml_pipeline/notebooks/AGEIS_KavachScam_NLP_Colab.ipynb`, it will download `ageis_nlp_models.zip`. Unzip its contents into this directory:

- `scam_rf_model.joblib`: The primary Random Forest binary scam detection model.
- `archetype_model.joblib`: The 10-class scam archetype classifier.
- `tfidf_vectorizer.joblib`: The fitted TF-IDF n-gram vectorizer (n-gram 1 to 3).
- `scam_nlp.onnx`: The converted ONNX model graph for mobile on-device inference.
- `model_metadata.json`: Model evaluation metrics (Accuracy, F1, ROC-AUC) and archetype mapping dictionary.

## Mobile App Deployment:
- Copy `scam_nlp.onnx` to `app/assets/models/scam_nlp.onnx` for on-device inference inside the React Native / Expo application.
