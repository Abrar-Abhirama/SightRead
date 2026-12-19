import pytest

from app.services.ocr.postprocess import normalize_text


@pytest.mark.parametrize(
    ("raw", "expected"),
    [
        ("  OBAT   PARACETAMOL  \n", "OBAT PARACETAMOL"),
        ("baris satu\r\nbaris dua", "baris satu\nbaris dua"),
        ("a\n\n\n\nb", "a\n\nb"),
        ("\t\n  \n", ""),
        ("satu\rdua", "satu\ndua"),
    ],
)
def test_normalize_text(raw: str, expected: str) -> None:
    assert normalize_text(raw) == expected
