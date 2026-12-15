"""
Unit tests for data loading, validation, duplicate handling, and splitting.
"""

import os
import pytest
import pandas as pd
from backend.ml.data import load_and_validate_data, get_stratified_split, compute_file_sha256
from backend.ml.schema import CANONICAL_FEATURES, TARGET_COLUMN


def test_file_sha256_computation(tmp_path):
    test_file = tmp_path / "test.txt"
    test_file.write_text("HeartWise AI Data Integrity Test", encoding="utf-8")
    checksum = compute_file_sha256(str(test_file))
    assert isinstance(checksum, str)
    assert len(checksum) == 64


def test_load_and_validate_raw_data():
    df, meta = load_and_validate_data(deduplicate=False)
    assert len(df) == 1025
    assert meta["exact_duplicates"] == 723
    assert meta["unique_row_count"] == 302
    assert meta["conflicting_target_groups"] == 0
    for col in CANONICAL_FEATURES + [TARGET_COLUMN]:
        assert col in df.columns


def test_load_and_validate_deduplicated_data():
    df, meta = load_and_validate_data(deduplicate=True)
    assert len(df) == 302
    assert df.duplicated().sum() == 0
    assert meta["effective_rows"] == 302
    assert df[TARGET_COLUMN].value_counts()[1] == 164
    assert df[TARGET_COLUMN].value_counts()[0] == 138


def test_missing_column_raises_error(tmp_path):
    bad_csv = tmp_path / "bad_heart.csv"
    bad_df = pd.DataFrame({"age": [50], "sex": [1]})
    bad_df.to_csv(bad_csv, index=False)

    with pytest.raises(ValueError, match="missing required columns"):
        load_and_validate_data(filepath=str(bad_csv))


def test_stratified_split_preserves_distribution():
    df, _ = load_and_validate_data(deduplicate=True)
    X_train, X_test, y_train, y_test = get_stratified_split(df, test_size=0.20, random_state=42)

    assert len(X_train) == 241
    assert len(X_test) == 61
    assert len(y_train) == 241
    assert len(y_test) == 61

    # Ratio of disease positive class should match closely
    train_pos_ratio = y_train.mean()
    test_pos_ratio = y_test.mean()
    assert abs(train_pos_ratio - test_pos_ratio) < 0.05
