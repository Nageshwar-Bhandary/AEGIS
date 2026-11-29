"""
Master Pipeline Script to build KavachScam-18K Dataset
Usage:
    python dataset/build_dataset.py --target 18000
"""

import argparse
import json
import os
import sys

# Add project root to sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from dataset.src.combinatorial_generator import generate_batch
from dataset.src.validator import DatasetValidator, split_and_save_dataset


def main():
    parser = argparse.ArgumentParser(description="Build KavachScam Dataset without AI Slop")
    parser.add_argument("--target", type=int, default=18000, help="Target number of unique valid samples to generate")
    parser.add_argument("--seed_file", type=str, default="dataset/data/seed_scams.json", help="Path to real seed transcripts")
    parser.add_argument("--output_dir", type=str, default="dataset/processed", help="Output directory for CSVs")
    parser.add_argument("--asr_noise", type=float, default=0.35, help="Probability of Whisper ASR noise injection")
    parser.add_argument("--jaccard", type=float, default=0.78, help="Max 3-gram Jaccard similarity threshold")
    args = parser.parse_args()

    print(f"[*] Starting KavachScam-18K dataset builder...")
    print(f"[*] Target: {args.target} unique, natural-sounding sentences")
    print(f"[*] Anti-Slop 3-gram Jaccard Threshold: {args.jaccard}")

    validator = DatasetValidator(jaccard_threshold=args.jaccard)
    valid_samples = []

    # 1. Ingest real-world seed transcripts first (100% human ground truth)
    if os.path.exists(args.seed_file):
        with open(args.seed_file, "r", encoding="utf-8") as f:
            seed_data = json.load(f)
            seeds_valid, stats = validator.validate_and_filter(seed_data)
            valid_samples.extend(seeds_valid)
            print(f"[+] Ingested {len(seeds_valid)} authentic human seed transcripts.")

    # 2. Progressive High-Entropy Generation Loop
    # Generates in batches until exactly args.target is reached
    batch_size = 2000
    total_evaluated = 0
    total_dropped = 0

    print(f"[*] Generating natural sentences across 5 scam archetypes + 5 benign controls...")

    while len(valid_samples) < args.target:
        needed = args.target - len(valid_samples)
        current_batch_size = max(batch_size, int(needed * 1.3))
        candidates = generate_batch(current_batch_size, asr_noise_prob=args.asr_noise)
        
        batch_valid, stats = validator.validate_and_filter(candidates)
        total_evaluated += stats["total_input"]
        total_dropped += stats["dedup_slop_dropped"]

        valid_samples.extend(batch_valid)
        print(f"    -> Progress: {min(len(valid_samples), args.target)} / {args.target} validated unique samples (Evaluated: {total_evaluated}, Dropped: {total_dropped})")

    # Trim to exact target
    valid_samples = valid_samples[:args.target]

    # Re-assign clean IDs
    for idx, s in enumerate(valid_samples):
        if not s["id"].startswith("SEED_"):
            s["id"] = f"KS_{idx+1:06d}"

    # 3. Export Stratified Splits
    print(f"\n[*] Exporting train/val/test splits to '{args.output_dir}'...")
    report = split_and_save_dataset(valid_samples, output_dir=args.output_dir)
    print(report)
    print(f"\n[SUCCESS] KavachScam-18K dataset successfully generated and validated at '{args.output_dir}'!")


if __name__ == "__main__":
    main()
