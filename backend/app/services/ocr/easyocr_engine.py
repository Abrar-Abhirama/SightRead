from collections.abc import Sequence
from dataclasses import dataclass
from statistics import median
from typing import Any

import cv2
import numpy as np

from app.core.errors import AppError
from app.services.ocr.base import OcrOutput
from app.services.ocr.postprocess import normalize_text

LINE_TOLERANCE_RATIO = 0.5


class EasyOcrEngine:
    name = "easyocr"

    def __init__(self, languages: Sequence[str]) -> None:
        self._languages = list(languages)
        self._reader: Any | None = None

    @property
    def version(self) -> str:
        try:
            import easyocr
        except ImportError as exc:
            raise AppError(503, "ocr_engine_unavailable", "EasyOCR tidak terpasang.") from exc
        return str(easyocr.__version__)

    def recognize(self, image: np.ndarray) -> OcrOutput:
        reader = self._get_reader()
        if image.ndim == 2:
            rgb = cv2.cvtColor(image, cv2.COLOR_GRAY2RGB)
        else:
            rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        detections = reader.readtext(rgb, detail=1, paragraph=False)
        text = normalize_text("\n".join(group_detections_into_lines(detections)))
        return OcrOutput(text=text, confidence=_mean_confidence(detections))

    def _get_reader(self) -> Any:
        if self._reader is None:
            try:
                import easyocr
            except ImportError as exc:
                raise AppError(503, "ocr_engine_unavailable", "EasyOCR tidak terpasang.") from exc
            self._reader = easyocr.Reader(self._languages, gpu=False, verbose=False)
        return self._reader


@dataclass(frozen=True)
class _Word:
    text: str
    center: float
    height: float
    left: float


def group_detections_into_lines(detections: Sequence[tuple[Any, str, float]]) -> list[str]:
    words = [_to_word(box, text) for box, text, _ in detections if str(text).strip()]
    if not words:
        return []

    tolerance = median(word.height for word in words) * LINE_TOLERANCE_RATIO
    words.sort(key=lambda word: word.center)

    lines: list[list[_Word]] = []
    for word in words:
        if lines:
            current = lines[-1]
            line_center = sum(entry.center for entry in current) / len(current)
            if abs(word.center - line_center) <= tolerance:
                current.append(word)
                continue
        lines.append([word])

    return [" ".join(entry.text for entry in sorted(line, key=lambda w: w.left)) for line in lines]


def _to_word(box: Sequence[Sequence[float]], text: str) -> _Word:
    ys = [float(point[1]) for point in box]
    xs = [float(point[0]) for point in box]
    top, bottom = min(ys), max(ys)
    return _Word(
        text=str(text).strip(),
        center=(top + bottom) / 2.0,
        height=bottom - top,
        left=min(xs),
    )


def _mean_confidence(detections: Sequence[tuple[Any, str, float]]) -> float | None:
    values = [float(conf) for _, text, conf in detections if str(text).strip()]
    if not values:
        return None
    return round(sum(values) / len(values), 4)
