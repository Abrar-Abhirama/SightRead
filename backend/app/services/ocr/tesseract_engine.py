from collections import OrderedDict
from typing import Any

import cv2
import numpy as np
import pytesseract
from pytesseract import Output

from app.core.errors import AppError
from app.services.ocr.base import OcrOutput
from app.services.ocr.postprocess import normalize_text


class TesseractEngine:
    name = "tesseract"

    def __init__(self, languages: str) -> None:
        self._languages = languages

    @property
    def version(self) -> str:
        try:
            return str(pytesseract.get_tesseract_version())
        except pytesseract.TesseractNotFoundError as exc:
            raise AppError(503, "ocr_engine_unavailable", "Tesseract OCR tidak ditemukan.") from exc

    def recognize(self, image: np.ndarray) -> OcrOutput:
        rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB) if image.ndim == 3 else image
        try:
            data = pytesseract.image_to_data(rgb, lang=self._languages, output_type=Output.DICT)
        except pytesseract.TesseractNotFoundError as exc:
            raise AppError(503, "ocr_engine_unavailable", "Tesseract OCR tidak ditemukan.") from exc
        except pytesseract.TesseractError as exc:
            raise AppError(500, "ocr_failed", "OCR gagal memproses gambar.") from exc

        text = normalize_text(_assemble_text(data))
        return OcrOutput(text=text, confidence=_mean_confidence(data))


def _assemble_text(data: dict[str, list[Any]]) -> str:
    lines: OrderedDict[tuple[int, int, int], list[str]] = OrderedDict()
    for index, word in enumerate(data["text"]):
        if not str(word).strip() or float(data["conf"][index]) < 0:
            continue
        block = int(data["block_num"][index])
        paragraph = int(data["par_num"][index])
        line = int(data["line_num"][index])
        lines.setdefault((block, paragraph, line), []).append(str(word))

    output: list[str] = []
    previous_paragraph: tuple[int, int] | None = None
    for key, words in lines.items():
        current_paragraph = (key[0], key[1])
        if previous_paragraph is not None and current_paragraph != previous_paragraph:
            output.append("")
        output.append(" ".join(words))
        previous_paragraph = current_paragraph
    return "\n".join(output)


def _mean_confidence(data: dict[str, list[Any]]) -> float | None:
    values = [
        float(conf)
        for word, conf in zip(data["text"], data["conf"], strict=True)
        if str(word).strip() and float(conf) >= 0
    ]
    if not values:
        return None
    return round(sum(values) / len(values) / 100.0, 4)
