from io import BytesIO
from pathlib import Path

import pytest
from PIL import Image

from app.core.errors import AppError
from app.services.image_processing.validation import validate_image

FIXTURES = Path(__file__).parent.parent / "fixtures"
MAX_BYTES = 5 * 1024 * 1024


def _encode(image: Image.Image, image_format: str) -> bytes:
    buffer = BytesIO()
    image.save(buffer, format=image_format)
    return buffer.getvalue()


def _text_like_image() -> Image.Image:
    image = Image.new("RGB", (300, 120), "white")
    image.paste((0, 0, 0), (40, 40, 260, 60))
    return image


def test_accepts_png_and_reports_dimensions() -> None:
    data = (FIXTURES / "label_clear.png").read_bytes()

    result = validate_image(data, MAX_BYTES)

    assert result.info.format == "PNG"
    assert (result.info.width, result.info.height) == (1100, 330)
    assert result.pixels.shape == (330, 1100, 3)


def test_accepts_jpeg() -> None:
    data = (FIXTURES / "label_clear.jpg").read_bytes()

    result = validate_image(data, MAX_BYTES)

    assert result.info.format == "JPEG"


def test_rejects_empty_file() -> None:
    with pytest.raises(AppError) as exc:
        validate_image(b"", MAX_BYTES)

    assert exc.value.code == "empty_file"
    assert exc.value.status_code == 400


def test_rejects_file_larger_than_limit() -> None:
    data = (FIXTURES / "label_clear.png").read_bytes()

    with pytest.raises(AppError) as exc:
        validate_image(data, max_bytes=100)

    assert exc.value.code == "file_too_large"
    assert exc.value.status_code == 413


def test_rejects_plain_text_renamed_as_image() -> None:
    with pytest.raises(AppError) as exc:
        validate_image(b"bukan gambar sama sekali", MAX_BYTES)

    assert exc.value.code == "unsupported_format"
    assert exc.value.status_code == 400


def test_rejects_unsupported_image_format() -> None:
    data = _encode(_text_like_image(), "GIF")

    with pytest.raises(AppError) as exc:
        validate_image(data, MAX_BYTES)

    assert exc.value.code == "unsupported_format"


def test_rejects_truncated_image() -> None:
    data = (FIXTURES / "label_clear.png").read_bytes()[:2000]

    with pytest.raises(AppError) as exc:
        validate_image(data, MAX_BYTES)

    assert exc.value.code == "corrupt_image"
    assert exc.value.status_code == 422


def test_rejects_image_smaller_than_minimum_side() -> None:
    data = _encode(Image.new("RGB", (10, 10), "black"), "PNG")

    with pytest.raises(AppError) as exc:
        validate_image(data, MAX_BYTES)

    assert exc.value.code == "image_too_small"


def test_rejects_blank_image() -> None:
    data = _encode(Image.new("RGB", (400, 300), "white"), "PNG")

    with pytest.raises(AppError) as exc:
        validate_image(data, MAX_BYTES)

    assert exc.value.code == "blank_image"
    assert exc.value.status_code == 422


def test_composites_transparent_png_onto_white() -> None:
    image = Image.new("RGBA", (200, 200), (0, 0, 0, 0))
    image.paste((0, 0, 0, 255), (20, 20, 180, 60))
    data = _encode(image, "PNG")

    result = validate_image(data, MAX_BYTES)

    assert int(result.pixels[0, 0, 0]) == 255
    assert int(result.pixels[40, 100, 0]) == 0
