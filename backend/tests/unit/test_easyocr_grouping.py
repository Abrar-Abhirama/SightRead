from app.services.ocr.easyocr_engine import group_detections_into_lines


def _box(left: float, top: float, width: float, height: float) -> list[list[float]]:
    return [
        [left, top],
        [left + width, top],
        [left + width, top + height],
        [left, top + height],
    ]


def test_words_on_same_row_are_joined_in_reading_order() -> None:
    detections = [
        (_box(200, 12, 80, 30), "PARACETAMOL", 0.9),
        (_box(20, 10, 160, 30), "OBAT", 0.95),
    ]

    assert group_detections_into_lines(detections) == ["OBAT PARACETAMOL"]


def test_rows_are_ordered_top_to_bottom() -> None:
    detections = [
        (_box(20, 100, 120, 30), "Dosis 3 tablet", 0.9),
        (_box(20, 10, 120, 30), "OBAT", 0.95),
    ]

    assert group_detections_into_lines(detections) == ["OBAT", "Dosis 3 tablet"]


def test_empty_detections_are_ignored() -> None:
    detections = [
        (_box(20, 10, 120, 30), "   ", 0.4),
        (_box(20, 60, 120, 30), "Simpan kering", 0.8),
    ]

    assert group_detections_into_lines(detections) == ["Simpan kering"]


def test_no_detections_yield_no_lines() -> None:
    assert group_detections_into_lines([]) == []
