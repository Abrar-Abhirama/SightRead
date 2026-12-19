from collections.abc import Sequence
from typing import TypeVar

T = TypeVar("T")


def normalize_for_scoring(text: str) -> str:
    return " ".join(text.split())


def edit_distance(reference: Sequence[T], hypothesis: Sequence[T]) -> int:
    previous = list(range(len(hypothesis) + 1))
    for i, ref_item in enumerate(reference, start=1):
        current = [i]
        for j, hyp_item in enumerate(hypothesis, start=1):
            substitution = previous[j - 1] + (0 if ref_item == hyp_item else 1)
            insertion = current[j - 1] + 1
            deletion = previous[j] + 1
            current.append(min(substitution, insertion, deletion))
        previous = current
    return previous[-1]


def character_error_rate(reference: str, hypothesis: str) -> float:
    ref = normalize_for_scoring(reference)
    if not ref:
        raise ValueError("Ground truth tidak boleh kosong")
    hyp = normalize_for_scoring(hypothesis)
    return edit_distance(ref, hyp) / len(ref) * 100.0


def word_error_rate(reference: str, hypothesis: str) -> float:
    ref_words = normalize_for_scoring(reference).split()
    if not ref_words:
        raise ValueError("Ground truth tidak boleh kosong")
    hyp_words = normalize_for_scoring(hypothesis).split()
    return edit_distance(ref_words, hyp_words) / len(ref_words) * 100.0
