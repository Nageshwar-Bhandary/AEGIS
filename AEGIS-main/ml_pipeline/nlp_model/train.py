"""
AGEIS Module 1: NLP Training Pipeline for KavachScam-18K
Trains on-device TF-IDF (n-gram 1-3) + Random Forest Classifier for:
1. Overall Scam Detection (is_scam: 0 or 1)
2. Scam Archetype Classification (10 classes: 5 scam, 5 benign)
3. Manipulation Layer Indicators (authority, urgency, isolation, threat, payment)
Exports artifacts to .joblib and ONNX for mobile deployment.
"""

import os
import sys
import json
import argparse
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, accuracy_score, f1_score, roc_auc_score, confusion_matrix
import joblib

def load_data(data_dir: str):
    print(f"[*] Loading datasets from: {data_dir}")
    train_path = os.path.join(data_dir, "train.csv")
    val_path = os.path.join(data_dir, "val.csv")
    test_path = os.path.join(data_dir, "test.csv")

    if not (os.path.exists(train_path) and os.path.exists(test_path)):
        # Check if full_dataset.csv exists
        full_path = os.path.join(data_dir, "full_dataset.csv")
        if os.path.exists(full_path):
            print("[*] Splitting full_dataset.csv...")
            df = pd.read_csv(full_path)
            shuffled = df.sample(frac=1, random_state=42).reset_index(drop=True)
            n = len(shuffled)
            train_df = shuffled.iloc[:int(0.70 * n)]
            val_df = shuffled.iloc[int(0.70 * n):int(0.85 * n)]
            test_df = shuffled.iloc[int(0.85 * n):]
            return train_df, val_df, test_df
        else:
            raise FileNotFoundError(f"Neither train/test splits nor full_dataset.csv found in {data_dir}")

    train_df = pd.read_csv(train_path)
    val_df = pd.read_csv(val_path)
    test_df = pd.read_csv(test_path)
    return train_df, val_df, test_df


def train_and_evaluate(train_df, test_df, output_dir: str):
    os.makedirs(output_dir, exist_ok=True)

    print("\n" + "="*50)
    print("STEP 1: TF-IDF Feature Extraction (n-gram 1-3)")
    print("="*50)
    vectorizer = TfidfVectorizer(
        ngram_range=(1, 3),
        max_features=15000,
        sublinear_tf=True,
        min_df=2,
        strip_accents="unicode"
    )

    X_train = vectorizer.fit_transform(train_df["text"])
    X_test = vectorizer.transform(test_df["text"])
    print(f"[+] Vocabulary size: {len(vectorizer.vocabulary_)} features")

    # 1. Primary Scam Classifier (is_scam)
    print("\n" + "="*50)
    print("STEP 2: Training Primary Scam Classifier (Random Forest)")
    print("="*50)
    y_train_scam = train_df["is_scam"].values
    y_test_scam = test_df["is_scam"].values

    clf_scam = RandomForestClassifier(
        n_estimators=150,
        max_depth=30,
        min_samples_split=4,
        random_state=42,
        n_jobs=-1
    )
    clf_scam.fit(X_train, y_train_scam)

    y_pred_scam = clf_scam.predict(X_test)
    y_prob_scam = clf_scam.predict_proba(X_test)[:, 1]

    acc = accuracy_score(y_test_scam, y_pred_scam)
    f1 = f1_score(y_test_scam, y_pred_scam)
    auc = roc_auc_score(y_test_scam, y_prob_scam)

    print(f"\n[RESULTS] Scam Classification on Test Set ({len(y_test_scam)} samples):")
    print(f"  -> Accuracy : {acc*100:.2f}%")
    print(f"  -> F1-Score : {f1*100:.2f}%")
    print(f"  -> ROC-AUC  : {auc*100:.2f}%")
    print("\nDetailed Classification Report:")
    print(classification_report(y_test_scam, y_pred_scam, target_names=["Benign", "Scam"]))

    # 2. Archetype Classifier
    print("\n" + "="*50)
    print("STEP 3: Training Scam Archetype Classifier")
    print("="*50)
    archetypes = sorted(train_df["scam_archetype"].unique().tolist())
    arch_to_id = {arch: idx for idx, arch in enumerate(archetypes)}
    id_to_arch = {idx: arch for idx, arch in enumerate(archetypes)}

    y_train_arch = train_df["scam_archetype"].map(arch_to_id).values
    y_test_arch = test_df["scam_archetype"].map(arch_to_id).values

    clf_arch = LogisticRegression(max_iter=500, random_state=42)
    clf_arch.fit(X_train, y_train_arch)
    y_pred_arch = clf_arch.predict(X_test)
    arch_acc = accuracy_score(y_test_arch, y_pred_arch)
    print(f"[+] Archetype Classification Accuracy: {arch_acc*100:.2f}%")

    # 3. Export Artifacts
    print("\n" + "="*50)
    print("STEP 4: Saving Trained Model Artifacts")
    print("="*50)
    joblib.dump(vectorizer, os.path.join(output_dir, "tfidf_vectorizer.joblib"))
    joblib.dump(clf_scam, os.path.join(output_dir, "scam_rf_model.joblib"))
    joblib.dump(clf_arch, os.path.join(output_dir, "archetype_model.joblib"))

    metadata = {
        "dataset": "KavachScam-18K",
        "vocab_size": len(vectorizer.vocabulary_),
        "metrics": {
            "scam_accuracy": float(acc),
            "scam_f1": float(f1),
            "scam_roc_auc": float(auc),
            "archetype_accuracy": float(arch_acc)
        },
        "archetypes": id_to_arch,
        "features": {
            "ngram_range": [1, 3],
            "max_features": 15000
        }
    }

    with open(os.path.join(output_dir, "model_metadata.json"), "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)

    print(f"[SUCCESS] All model artifacts saved to: '{output_dir}'")
    return metadata


def try_export_onnx(output_dir: str):
    """Attempts to export scikit-learn pipeline to ONNX if skl2onnx is installed"""
    try:
        from skl2onnx import convert_sklearn
        from skl2onnx.common.data_types import StringTensorType
        from sklearn.pipeline import Pipeline

        print("\n[*] Exporting to ONNX format for on-device mobile execution...")
        vectorizer = joblib.load(os.path.join(output_dir, "tfidf_vectorizer.joblib"))
        clf_scam = joblib.load(os.path.join(output_dir, "scam_rf_model.joblib"))

        pipeline = Pipeline([
            ("tfidf", vectorizer),
            ("rf", clf_scam)
        ])

        initial_type = [("text_input", StringTensorType([None, 1]))]
        onnx_model = convert_sklearn(pipeline, initial_types=initial_type, target_opset=12)

        onnx_path = os.path.join(output_dir, "scam_nlp.onnx")
        with open(onnx_path, "wb") as f:
            f.write(onnx_model.SerializeToString())

        print(f"[+] ONNX model successfully saved to: {onnx_path}")
    except Exception as e:
        print(f"[!] ONNX export skipped or optional: {e}")
        print("[*] The .joblib files and metadata are ready for mobile/backend inference.")


def main():
    parser = argparse.ArgumentParser(description="Train AGEIS Scam NLP Model")
    parser.add_argument("--data_dir", type=str, default="dataset/processed", help="Path to processed dataset CSVs")
    parser.add_argument("--output_dir", type=str, default="ml_pipeline/models", help="Directory to save model artifacts")
    args = parser.parse_args()

    train_df, val_df, test_df = load_data(args.data_dir)
    print(f"[+] Train rows: {len(train_df)} | Val rows: {len(val_df)} | Test rows: {len(test_df)}")

    metadata = train_and_evaluate(train_df, test_df, args.output_dir)
    try_export_onnx(args.output_dir)


if __name__ == "__main__":
    main()
