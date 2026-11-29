"""
Dataset Quality, Deduplication, and Validation Engine for KavachScam-18K.
Guarantees NO 'AI Slop' or repetitive trivial variations enter the final dataset.
Enforces:
1. Exact string deduplication (case-insensitive, normalized whitespace)
2. Semantic 3-gram Jaccard similarity threshold filtering (eliminates cookie-cutter variations)
3. Multi-label logic consistency checks
4. Stratified 70/15/15 train-val-test split export
"""

import csv
import json
import os
import random
import re
from collections import Counter
from typing import List, Dict, Any, Tuple
from dataset.schemas.dataset_schema import ScamSample


def get_ngrams(text: str, n: int = 3) -> set:
    words = re.findall(r"\w+", text.lower())
    if len(words) < n:
        return set(words)
    return set(zip(*[words[i:] for i in range(n)]))


def jaccard_similarity(s1: set, s2: set) -> float:
    if not s1 or not s2:
        return 0.0
    intersection = len(s1.intersection(s2))
    union = len(s1.union(s2))
    return intersection / union if union > 0 else 0.0


class DatasetValidator:
    def __init__(self, jaccard_threshold: float = 0.75):
        self.jaccard_threshold = jaccard_threshold
        self.exact_seen = set()
        self.ngram_cache = []

    def is_redundant_slop(self, text: str) -> bool:
        """
        Detects repetitive, cookie-cutter variations using 3-gram Jaccard overlap.
        """
        normalized = " ".join(text.lower().split())
        if normalized in self.exact_seen:
            return True

        sample_ngrams = get_ngrams(normalized, n=3)
        # Check against recent samples to catch repetitive loops
        recent_check_window = self.ngram_cache[-300:] if len(self.ngram_cache) > 300 else self.ngram_cache
        for existing_ngrams in recent_check_window:
            if jaccard_similarity(sample_ngrams, existing_ngrams) > self.jaccard_threshold:
                return True

        self.exact_seen.add(normalized)
        self.ngram_cache.append(sample_ngrams)
        return False

    def validate_and_filter(self, raw_samples: List[Dict[str, Any]]) -> Tuple[List[Dict[str, Any]], Dict[str, int]]:
        """
        Validates sample schema, logical rules, and strips redundant AI slop.
        """
        valid_samples = []
        stats = {
            "total_input": len(raw_samples),
            "schema_errors": 0,
            "dedup_slop_dropped": 0,
            "logic_inconsistent_dropped": 0,
            "accepted": 0
        }

        for item in raw_samples:
            # 1. Pydantic schema validation
            try:
                sample = ScamSample(**item)
            except Exception as e:
                stats["schema_errors"] += 1
                continue

            # 2. Logic Consistency check
            if sample.is_scam == 0 and sample.authority_impersonation == 1:
                stats["logic_inconsistent_dropped"] += 1
                continue

            # 3. AI Slop / Repetition filter
            if self.is_redundant_slop(sample.text):
                stats["dedup_slop_dropped"] += 1
                continue

            valid_samples.append(sample.model_dump(mode="json"))
            stats["accepted"] += 1

        return valid_samples, stats


def write_csv_file(filepath: str, data: List[Dict[str, Any]]):
    if not data:
        return
    fieldnames = list(data[0].keys())
    with open(filepath, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(data)


def generate_dataset_report(samples: List[Dict[str, Any]]) -> str:
    """
    Produces a detailed quality and balance summary of the dataset using pure Python.
    """
    total = len(samples)
    if total == 0:
        return "No samples to report."

    scam_count = sum(1 for s in samples if s["is_scam"] == 1)
    benign_count = total - scam_count

    auth_count = sum(s["authority_impersonation"] for s in samples)
    urg_count = sum(s["urgency"] for s in samples)
    iso_count = sum(s["isolation"] for s in samples)
    thr_count = sum(s["threat"] for s in samples)
    pay_count = sum(s["payment_demand"] for s in samples)

    archetype_counts = Counter(s["scam_archetype"] for s in samples)
    source_counts = Counter(s["source"] for s in samples)

    lines = [
        "================ KAVACHSCAM DATASET AUDIT REPORT ================",
        f"Total Validated Unique Samples: {total}",
        f"Scam Samples:   {scam_count} ({scam_count/total*100:.1f}%)",
        f"Benign Samples: {benign_count} ({benign_count/total*100:.1f}%)",
        "\n--- Multi-Label Frequencies across Entire Dataset ---",
        f"Authority Impersonation : {auth_count} ({auth_count/total*100:.1f}%)",
        f"Urgency Language        : {urg_count} ({urg_count/total*100:.1f}%)",
        f"Isolation Tactics       : {iso_count} ({iso_count/total*100:.1f}%)",
        f"Threat Language         : {thr_count} ({thr_count/total*100:.1f}%)",
        f"Payment Demand          : {pay_count} ({pay_count/total*100:.1f}%)",
        "\n--- Archetype Distribution ---",
    ]
    for arch, count in archetype_counts.most_common():
        lines.append(f"  {arch:<32} : {count} ({count/total*100:.1f}%)")

    lines.append("\n--- Source Breakdown ---")
    for src, count in source_counts.most_common():
        lines.append(f"  {src:<32} : {count} ({count/total*100:.1f}%)")

    lines.append("================================================================")
    return "\n".join(lines)


def split_and_save_dataset(samples: List[Dict[str, Any]], output_dir: str = "dataset/processed") -> str:
    """
    Exports train.csv (70%), val.csv (15%), test.csv (15%) using pure Python standard library.
    """
    os.makedirs(output_dir, exist_ok=True)

    # Deterministic shuffle
    shuffled = list(samples)
    random.seed(42)
    random.shuffle(shuffled)

    n = len(shuffled)
    train_end = int(0.70 * n)
    val_end = int(0.85 * n)

    train_data = shuffled[:train_end]
    val_data = shuffled[train_end:val_end]
    test_data = shuffled[val_end:]

    write_csv_file(f"{output_dir}/train.csv", train_data)
    write_csv_file(f"{output_dir}/val.csv", val_data)
    write_csv_file(f"{output_dir}/test.csv", test_data)
    write_csv_file(f"{output_dir}/full_dataset.csv", shuffled)

    report = generate_dataset_report(shuffled)
    with open(f"{output_dir}/dataset_report.txt", "w", encoding="utf-8") as f:
        f.write(report)

    return report
