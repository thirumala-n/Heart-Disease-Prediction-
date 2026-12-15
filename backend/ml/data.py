"""
Data loading, validation, duplicate auditing, and stratified splitting for HeartWise AI.
"""

import os
import hashlib
from typing import Tuple, Dict, Any, Optional
import pandas as pd
from sklearn.model_selection import train_test_split

try:
    from backend.ml.schema import CANONICAL_FEATURES, TARGET_COLUMN
except ImportError:
    from ml.schema import CANONICAL_FEATURES, TARGET_COLUMN


def compute_file_sha256(filepath: str) -> str:
    """Computes SHA-256 checksum of a file for provenance tracking."""
    sha256_hash = hashlib.sha256()
    with open(filepath, "rb") as f:
        for byte_block in iter(lambda: f.read(4096), b""):
            sha256_hash.update(byte_block)
    return sha256_hash.hexdigest()


def find_dataset_path(preferred_path: Optional[str] = None) -> str:
    """Locates the dataset file across potential local repository paths."""
    candidates = [
        preferred_path,
        os.path.join("data", "heart.csv"),
        "heart.csv",
        os.path.join("..", "data", "heart.csv"),
        os.path.join("..", "heart.csv"),
        os.path.join(os.path.dirname(__file__), "..", "..", "data", "heart.csv"),
        os.path.join(os.path.dirname(__file__), "..", "..", "heart.csv"),
    ]
    for path in candidates:
        if path and os.path.exists(path):
            return os.path.abspath(path)
    raise FileNotFoundError("Could not find 'heart.csv' in expected project directories.")


def load_and_validate_data(
    filepath: Optional[str] = None,
    deduplicate: bool = True,
    save_cleaned: bool = True,
) -> Tuple[pd.DataFrame, Dict[str, Any]]:
    """
    Loads heart disease dataset, validates its structure, audits duplicates,
    and returns DataFrame and metadata profile.
    """
    resolved_path = find_dataset_path(filepath)
    file_checksum = compute_file_sha256(resolved_path)

    raw_df = pd.read_csv(resolved_path)
    raw_rows = len(raw_df)

    # 1. Column validation
    expected_cols = CANONICAL_FEATURES + [TARGET_COLUMN]
    missing_cols = [c for c in expected_cols if c not in raw_df.columns]
    if missing_cols:
        raise ValueError(f"Dataset missing required columns: {missing_cols}")

    # Reorder columns to canonical order
    df = raw_df[expected_cols].copy()

    # 2. Missing value audit
    null_counts = df.isnull().sum().to_dict()
    total_nulls = int(df.isnull().sum().sum())
    if total_nulls > 0:
        raise ValueError(f"Dataset contains unexpected missing values: {null_counts}")

    # 3. Duplicate row audit
    duplicate_mask = df.duplicated()
    exact_duplicates_count = int(duplicate_mask.sum())
    unique_rows_count = raw_rows - exact_duplicates_count

    # Check for conflicting targets among otherwise identical feature vectors
    conflicts = df.groupby(CANONICAL_FEATURES)[TARGET_COLUMN].nunique()
    conflicting_groups = int((conflicts > 1).sum())

    metadata: Dict[str, Any] = {
        "source_file": resolved_path,
        "sha256": file_checksum,
        "raw_row_count": raw_rows,
        "exact_duplicates": exact_duplicates_count,
        "unique_row_count": unique_rows_count,
        "conflicting_target_groups": conflicting_groups,
        "deduplicated_applied": deduplicate,
    }

    if deduplicate:
        # Deduplicate to prevent train-test contamination and pseudo-generalization
        df = df.drop_duplicates(subset=CANONICAL_FEATURES).copy().reset_index(drop=True)
        metadata["effective_rows"] = len(df)
        metadata["target_distribution"] = df[TARGET_COLUMN].value_counts().to_dict()
        
        # Optionally save cleaned dataset
        if save_cleaned:
            cleaned_dir = os.path.dirname(resolved_path)
            cleaned_path = os.path.join(cleaned_dir, "heart_cleaned.csv")
            try:
                df.to_csv(cleaned_path, index=False)
                metadata["cleaned_saved_to"] = os.path.abspath(cleaned_path)
            except Exception:
                pass
    else:
        metadata["effective_rows"] = raw_rows
        metadata["target_distribution"] = df[TARGET_COLUMN].value_counts().to_dict()

    return df, metadata


def get_stratified_split(
    df: pd.DataFrame,
    test_size: float = 0.20,
    random_state: int = 42,
) -> Tuple[pd.DataFrame, pd.DataFrame, pd.Series, pd.Series]:
    """
    Performs stratified train/test split on canonical features.
    Guarantees strict separation: X_train, X_test, y_train, y_test.
    """
    X = df[CANONICAL_FEATURES].copy()
    y = df[TARGET_COLUMN].copy()

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=test_size,
        stratify=y,
        random_state=random_state,
    )

    return X_train, X_test, y_train, y_test
