from dataclasses import dataclass
from io import BytesIO

import cv2
import numpy as np
from PIL import Image, UnidentifiedImageError

from app.core.errors import AppError
from app.core.limits import (
    ALLOWED_IMAGE_FORMATS,
    BLANK_IMAGE_STD_THRESHOLD,
    MAX_IMAGE_PIXELS,
    MAX_IMAGE_SIDE,
    MIN_IMAGE_SIDE,
)


@dataclass(frozen=True)
class ImageInfo:
    format: str
    width: int
    height: int


@dataclass(frozen=True)
class ValidatedImage:
    info: ImageInfo
    pixels: np.ndarray


def validate_image(data: bytes, max_bytes: int) -> ValidatedImage:
    if not data:
        raise AppError(400, "empty_file", "File kosong.")
    if len(data) > max_bytes:
        raise AppError(
            413,
            "file_too_large",
            f"Ukuran file melebihi batas {max_bytes // (1024 * 1024)} MB.",
        )

    info = _inspect_header(data)
    pixels = _decode(data)

    height, width = pixels.shape[:2]
    if (width, height) != (info.width, info.height):
        raise AppError(422, "corrupt_image", "Ukuran gambar tidak konsisten.")

    if float(np.std(cv2.cvtColor(pixels, cv2.COLOR_BGR2GRAY))) < BLANK_IMAGE_STD_THRESHOLD:
        raise AppError(422, "blank_image", "Gambar tidak mengandung konten yang dapat dibaca.")

    return ValidatedImage(info=info, pixels=pixels)


def _inspect_header(data: bytes) -> ImageInfo:
    try:
        with Image.open(BytesIO(data)) as probe:
            image_format = probe.format
            width, height = probe.size
            probe.verify()
    except UnidentifiedImageError as exc:
        raise AppError(400, "unsupported_format", "Format gambar harus JPG atau PNG.") from exc
    except (OSError, SyntaxError, ValueError) as exc:
        raise AppError(422, "corrupt_image", "Gambar rusak atau tidak dapat dibaca.") from exc

    if image_format not in ALLOWED_IMAGE_FORMATS:
        raise AppError(400, "unsupported_format", "Format gambar harus JPG atau PNG.")

    if min(width, height) < MIN_IMAGE_SIDE:
        raise AppError(422, "image_too_small", "Resolusi gambar terlalu kecil untuk dibaca.")
    if max(width, height) > MAX_IMAGE_SIDE or width * height > MAX_IMAGE_PIXELS:
        raise AppError(422, "image_too_large", "Resolusi gambar terlalu besar untuk diproses.")

    return ImageInfo(format=image_format, width=width, height=height)


def _decode(data: bytes) -> np.ndarray:
    raw = cv2.imdecode(np.frombuffer(data, dtype=np.uint8), cv2.IMREAD_UNCHANGED)
    if raw is None:
        raise AppError(422, "corrupt_image", "Gambar rusak atau tidak dapat dibaca.")

    if raw.ndim == 2:
        return cv2.cvtColor(raw, cv2.COLOR_GRAY2BGR)
    if raw.shape[2] == 4:
        alpha = raw[:, :, 3:4].astype(np.float32) / 255.0
        color = raw[:, :, :3].astype(np.float32)
        composed = color * alpha + 255.0 * (1.0 - alpha)
        return composed.astype(np.uint8)
    return raw[:, :, :3]
