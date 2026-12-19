import shutil
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import create_app

FIXTURES = Path(__file__).parent.parent / "fixtures"

pytestmark = pytest.mark.skipif(
    shutil.which("tesseract") is None,
    reason="Tesseract OCR tidak terpasang",
)


def test_tesseract_reads_clear_label() -> None:
    client = TestClient(create_app())
    data = (FIXTURES / "label_clear.png").read_bytes()

    response = client.post(
        "/api/ocr/extract",
        files={"file": ("label_clear.png", data, "image/png")},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["engine"] == "tesseract"
    assert "PARACETAMOL" in body["text"]
    assert "500" in body["text"]
    assert body["confidence"] is not None
    assert 0.0 < body["confidence"] <= 1.0


def test_tesseract_reads_jpeg_label() -> None:
    client = TestClient(create_app())
    data = (FIXTURES / "label_clear.jpg").read_bytes()

    response = client.post(
        "/api/ocr/extract",
        files={"file": ("label_clear.jpg", data, "image/jpeg")},
    )

    assert response.status_code == 200
    assert "PARACETAMOL" in response.json()["text"]
