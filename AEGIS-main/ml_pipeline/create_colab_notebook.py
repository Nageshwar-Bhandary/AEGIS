import json
import os

notebook = {
 "cells": [
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "# 🛡️ AGEIS — KavachScam-18K NLP Model Training (Google Colab)\n",
    "This notebook trains the **Module 1 Scam Conversation NLP Classifier** using **TF-IDF (n-gram 1-3) + Random Forest** on the **KavachScam-18K** dataset.\n",
    "\n",
    "### Generated Deliverables:\n",
    "1. `scam_rf_model.joblib` (Primary Scam Binary Detector)\n",
    "2. `archetype_model.joblib` (10-class Scam Archetype Classifier)\n",
    "3. `tfidf_vectorizer.joblib` (N-gram Vocabulary Vectorizer)\n",
    "4. `scam_nlp.onnx` (Lightweight on-device ONNX model for mobile)\n",
    "5. `model_metadata.json` (Metrics, threshold configs, and archetype mappings)\n",
    "6. `ageis_nlp_models.zip` (Package ready to drop into `Major_project/ml_pipeline/models/`)"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "## Step 1: Install Dependencies"
   ]
  },
  {
   "cell_type": "code",
   "execution_count": None,
   "metadata": {},
   "outputs": [],
   "source": [
    "!pip install -q scikit-learn pandas numpy joblib skl2onnx onnxruntime matplotlib seaborn"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "## Step 2: Upload Dataset CSVs\n",
    "Upload `train.csv` and `test.csv` (or simply `full_dataset.csv`) generated from `dataset/processed/`."
   ]
  },
  {
   "cell_type": "code",
   "execution_count": None,
   "metadata": {},
   "outputs": [],
   "source": [
    "from google.colab import files\n",
    "import os\n",
    "\n",
    "print('Please upload train.csv and test.csv (or full_dataset.csv):')\n",
    "uploaded = files.upload()\n",
    "print('Uploaded files:', list(uploaded.keys()))"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "## Step 3: Load Data & Inspect Class Balance"
   ]
  },
  {
   "cell_type": "code",
   "execution_count": None,
   "metadata": {},
   "outputs": [],
   "source": [
    "import pandas as pd\n",
    "import numpy as np\n",
    "\n",
    "if 'train.csv' in uploaded and 'test.csv' in uploaded:\n",
    "    train_df = pd.read_csv('train.csv')\n",
    "    test_df = pd.read_csv('test.csv')\n",
    "elif 'full_dataset.csv' in uploaded:\n",
    "    df = pd.read_csv('full_dataset.csv').sample(frac=1, random_state=42).reset_index(drop=True)\n",
    "    split_idx = int(0.85 * len(df))\n",
    "    train_df = df.iloc[:split_idx]\n",
    "    test_df = df.iloc[split_idx:]\n",
    "else:\n",
    "    first_csv = [f for f in uploaded.keys() if f.endswith('.csv')][0]\n",
    "    df = pd.read_csv(first_csv).sample(frac=1, random_state=42).reset_index(drop=True)\n",
    "    split_idx = int(0.85 * len(df))\n",
    "    train_df = df.iloc[:split_idx]\n",
    "    test_df = df.iloc[split_idx:]\n",
    "\n",
    "print(f'Train samples: {len(train_df)} | Test samples: {len(test_df)}')\n",
    "print('\\n--- Train Class Balance ---')\n",
    "print(train_df['is_scam'].value_counts(normalize=True).rename({1: 'Scam', 0: 'Benign'}))"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "## Step 4: Extract TF-IDF N-grams (1-3)"
   ]
  },
  {
   "cell_type": "code",
   "execution_count": None,
   "metadata": {},
   "outputs": [],
   "source": [
    "from sklearn.feature_extraction.text import TfidfVectorizer\n",
    "\n",
    "vectorizer = TfidfVectorizer(\n",
    "    ngram_range=(1, 3),\n",
    "    max_features=15000,\n",
    "    sublinear_tf=True,\n",
    "    min_df=2,\n",
    "    strip_accents='unicode'\n",
    ")\n",
    "\n",
    "print('[*] Extracting TF-IDF features...')\n",
    "X_train = vectorizer.fit_transform(train_df['text'].astype(str))\n",
    "X_test = vectorizer.transform(test_df['text'].astype(str))\n",
    "print(f'[+] Extracted {X_train.shape[1]} n-gram features!')"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "## Step 5: Train Primary Scam Classifier (Random Forest) & Evaluate"
   ]
  },
  {
   "cell_type": "code",
   "execution_count": None,
   "metadata": {},
   "outputs": [],
   "source": [
    "from sklearn.ensemble import RandomForestClassifier\n",
    "from sklearn.metrics import classification_report, accuracy_score, f1_score, roc_auc_score, confusion_matrix\n",
    "import matplotlib.pyplot as plt\n",
    "import seaborn as sns\n",
    "\n",
    "y_train_scam = train_df['is_scam'].values\n",
    "y_test_scam = test_df['is_scam'].values\n",
    "\n",
    "print('[*] Training Random Forest Classifier on KavachScam...')\n",
    "clf_scam = RandomForestClassifier(\n",
    "    n_estimators=150,\n",
    "    max_depth=30,\n",
    "    min_samples_split=4,\n",
    "    random_state=42,\n",
    "    n_jobs=-1\n",
    ")\n",
    "clf_scam.fit(X_train, y_train_scam)\n",
    "\n",
    "y_pred_scam = clf_scam.predict(X_test)\n",
    "y_prob_scam = clf_scam.predict_proba(X_test)[:, 1]\n",
    "\n",
    "acc = accuracy_score(y_test_scam, y_pred_scam)\n",
    "f1 = f1_score(y_test_scam, y_pred_scam)\n",
    "auc = roc_auc_score(y_test_scam, y_prob_scam)\n",
    "\n",
    "print('\\n' + '='*50)\n",
    "print('[EVALUATION RESULTS]')\n",
    "print('='*50)\n",
    "print(f'  Accuracy : {acc*100:.2f}%')\n",
    "print(f'  F1-Score : {f1*100:.2f}%')\n",
    "print(f'  ROC-AUC  : {auc*100:.2f}%')\n",
    "print('\\nDetailed Classification Report:')\n",
    "print(classification_report(y_test_scam, y_pred_scam, target_names=['Benign', 'Scam']))\n",
    "\n",
    "# Confusion Matrix Plot\n",
    "cm = confusion_matrix(y_test_scam, y_pred_scam)\n",
    "plt.figure(figsize=(5, 4))\n",
    "sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', xticklabels=['Benign', 'Scam'], yticklabels=['Benign', 'Scam'])\n",
    "plt.title('Confusion Matrix: Scam Detection')\n",
    "plt.ylabel('Actual')\n",
    "plt.xlabel('Predicted')\n",
    "plt.show()"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "## Step 6: Train Archetype Classifier (10 Categories)"
   ]
  },
  {
   "cell_type": "code",
   "execution_count": None,
   "metadata": {},
   "outputs": [],
   "source": [
    "from sklearn.linear_model import LogisticRegression\n",
    "\n",
    "archetypes = sorted(train_df['scam_archetype'].unique().tolist())\n",
    "arch_to_id = {arch: idx for idx, arch in enumerate(archetypes)}\n",
    "id_to_arch = {idx: arch for idx, arch in enumerate(archetypes)}\n",
    "\n",
    "y_train_arch = train_df['scam_archetype'].map(arch_to_id).values\n",
    "y_test_arch = test_df['scam_archetype'].map(arch_to_id).values\n",
    "\n",
    "clf_arch = LogisticRegression(max_iter=500, random_state=42)\n",
    "clf_arch.fit(X_train, y_train_arch)\n",
    "y_pred_arch = clf_arch.predict(X_test)\n",
    "arch_acc = accuracy_score(y_test_arch, y_pred_arch)\n",
    "print(f'Archetype Classification Accuracy: {arch_acc*100:.2f}%')"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "## Step 7: Export Artifacts (Joblib & ONNX) & Download Zip"
   ]
  },
  {
   "cell_type": "code",
   "execution_count": None,
   "metadata": {},
   "outputs": [],
   "source": [
    "import joblib\n",
    "import json\n",
    "import shutil\n",
    "\n",
    "os.makedirs('ageis_models', exist_ok=True)\n",
    "\n",
    "# 1. Save Joblib models\n",
    "joblib.dump(vectorizer, 'ageis_models/tfidf_vectorizer.joblib')\n",
    "joblib.dump(clf_scam, 'ageis_models/scam_rf_model.joblib')\n",
    "joblib.dump(clf_arch, 'ageis_models/archetype_model.joblib')\n",
    "\n",
    "# 2. Save Metadata\n",
    "metadata = {\n",
    "    'dataset': 'KavachScam-18K',\n",
    "    'vocab_size': len(vectorizer.vocabulary_),\n",
    "    'metrics': {\n",
    "        'scam_accuracy': float(acc),\n",
    "        'scam_f1': float(f1),\n",
    "        'scam_roc_auc': float(auc),\n",
    "        'archetype_accuracy': float(arch_acc)\n",
    "    },\n",
    "    'archetypes': id_to_arch,\n",
    "    'features': {\n",
    "        'ngram_range': [1, 3],\n",
    "        'max_features': 15000\n",
    "    }\n",
    "}\n",
    "with open('ageis_models/model_metadata.json', 'w', encoding='utf-8') as f:\n",
    "    json.dump(metadata, f, indent=2)\n",
    "\n",
    "# 3. Export ONNX (for mobile app on-device inference)\n",
    "try:\n",
    "    from skl2onnx import convert_sklearn\n",
    "    from skl2onnx.common.data_types import StringTensorType\n",
    "    from sklearn.pipeline import Pipeline\n",
    "    \n",
    "    pipe = Pipeline([('tfidf', vectorizer), ('clf', clf_scam)])\n",
    "    initial_type = [('text_input', StringTensorType([None, 1]))]\n",
    "    onnx_model = convert_sklearn(pipe, initial_types=initial_type, target_opset=12)\n",
    "    with open('ageis_models/scam_nlp.onnx', 'wb') as f:\n",
    "        f.write(onnx_model.SerializeToString())\n",
    "    print('[+] Exported scam_nlp.onnx successfully!')\n",
    "except Exception as e:\n",
    "    print(f'[!] ONNX export notice: {e}')\n",
    "\n",
    "# 4. Zip and Download\n",
    "shutil.make_archive('ageis_nlp_models', 'zip', 'ageis_models')\n",
    "print('\\n[SUCCESS] Downloading ageis_nlp_models.zip...')\n",
    "files.download('ageis_nlp_models.zip')"
   ]
  }
 ],
 "metadata": {
  "language_info": {
   "name": "python"
  }
 },
 "nbformat": 4,
 "nbformat_minor": 2
}

os.makedirs("ml_pipeline/notebooks", exist_ok=True)
with open("ml_pipeline/notebooks/AGEIS_KavachScam_NLP_Colab.ipynb", "w", encoding="utf-8") as f:
    json.dump(notebook, f, indent=1)
print("Notebook successfully saved to ml_pipeline/notebooks/AGEIS_KavachScam_NLP_Colab.ipynb")
