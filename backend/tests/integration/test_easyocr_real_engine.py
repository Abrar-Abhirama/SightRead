import importlib.util
from pathlib import Path

import cv2
import pytest

from app.services.ocr.easyocr_engine import EasyOcrEngine

FIXTURES = Path(__file__).parent.parent / "fixtures"

pytestmark = pytest.mark.skipif(
    importlib.util.find_spec("easyocr") is None,
    reason="EasyOCR tidak terpasang (install grup experiments)",
)


def test_easyocr_reads_clear_label() -> None:
    image = cv2.imread(str(FIXTURES / "label_clear.png"))
    assert image is not None

    output = EasyOcrEngine(languages=["id", "en"]).recognize(image)

    assert "PARACETAMOL" in output.text
    assert output.confidence is not None
