import pytest
from evaluation.metrics import (
    character_error_rate,
    edit_distance,
    normalize_for_scoring,
    word_error_rate,
)


def test_identical_text_has_zero_error() -> None:
    assert character_error_rate("OBAT PARACETAMOL", "OBAT PARACETAMOL") == 0.0
    assert word_error_rate("OBAT PARACETAMOL", "OBAT PARACETAMOL") == 0.0


def test_single_character_substitution() -> None:
    assert edit_distance("kucing", "kuching") == 1
    assert character_error_rate("kucing", "kuching") == pytest.approx(100 / 6)


def test_single_word_substitution_in_three_words() -> None:
    assert word_error_rate("a b c", "a x c") == pytest.approx(100 / 3)


def test_missing_text_is_full_error() -> None:
    assert character_error_rate("dosis 3", "") == 100.0
    assert word_error_rate("dosis 3", "") == 100.0


def test_extra_text_counts_as_insertions() -> None:
    assert edit_distance("ab", "abcd") == 2
    assert character_error_rate("ab", "abcd") == pytest.approx(100.0)


def test_whitespace_and_newlines_are_normalized() -> None:
    assert normalize_for_scoring("  satu\n\ndua \t tiga ") == "satu dua tiga"
    assert character_error_rate("satu\ndua", "satu dua") == 0.0


def test_empty_reference_is_rejected() -> None:
    with pytest.raises(ValueError):
        character_error_rate("   ", "apa saja")
    with pytest.raises(ValueError):
        word_error_rate("", "apa saja")
