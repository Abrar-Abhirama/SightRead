import cv2
import numpy as np
import pytest

from app.services.image_processing.adaptive import adaptive_threshold
from app.services.image_processing.contrast import enhance_contrast
from app.services.image_processing.denoise import gaussian_blur, median_blur
from app.services.image_processing.deskew import deskew, estimate_skew_angle
from app.services.image_processing.grayscale import to_grayscale
from app.services.image_processing.pipeline import PRESETS, get_preset, run_pipeline
from app.services.image_processing.threshold import otsu_threshold


def _text_strip(width: int = 600, height: int = 200) -> np.ndarray:
    image = np.full((height, width, 3), 255, dtype=np.uint8)
    for row in range(40, height - 40, 50):
        cv2.line(image, (60, row), (width - 60, row), (0, 0, 0), 12)
    return image


def _rotated_strip(angle: float) -> np.ndarray:
    base = _text_strip()
    height, width = base.shape[:2]
    matrix = cv2.getRotationMatrix2D((width / 2, height / 2), angle, 1.0)
    return cv2.warpAffine(base, matrix, (width, height), borderValue=(255, 255, 255))


def test_grayscale_produces_single_channel() -> None:
    gray = to_grayscale(_text_strip())

    assert gray.ndim == 2
    assert gray.dtype == np.uint8


def test_grayscale_keeps_single_channel_input() -> None:
    gray = to_grayscale(np.zeros((10, 10), dtype=np.uint8))

    assert gray.shape == (10, 10)


def test_otsu_threshold_outputs_only_black_and_white() -> None:
    gray = to_grayscale(_text_strip())

    binary = otsu_threshold(gray)

    assert set(np.unique(binary).tolist()) <= {0, 255}


def test_adaptive_threshold_outputs_only_black_and_white() -> None:
    gray = to_grayscale(_text_strip())

    binary = adaptive_threshold(gray, block_size=31, c=10)

    assert set(np.unique(binary).tolist()) <= {0, 255}


@pytest.mark.parametrize("block_size", [2, 4, 1])
def test_adaptive_threshold_rejects_invalid_block_size(block_size: int) -> None:
    with pytest.raises(ValueError):
        adaptive_threshold(np.zeros((20, 20), dtype=np.uint8), block_size=block_size)


def test_median_blur_removes_salt_noise() -> None:
    gray = np.full((50, 50), 255, dtype=np.uint8)
    gray[10, 10] = 0

    cleaned = median_blur(gray, ksize=3)

    assert cleaned[10, 10] == 255


def test_gaussian_blur_keeps_shape() -> None:
    gray = np.zeros((40, 60), dtype=np.uint8)

    assert gaussian_blur(gray, ksize=5).shape == (40, 60)


@pytest.mark.parametrize("ksize", [2, 4])
def test_blur_rejects_even_kernel(ksize: int) -> None:
    with pytest.raises(ValueError):
        median_blur(np.zeros((10, 10), dtype=np.uint8), ksize=ksize)


def test_clahe_increases_local_contrast_of_low_contrast_image() -> None:
    low = np.full((120, 120), 100, dtype=np.uint8)
    low[:, :60] = 110

    enhanced = enhance_contrast(low, clip_limit=2.0, tile_grid=8)

    enhanced_range = int(np.max(enhanced)) - int(np.min(enhanced))
    original_range = int(np.max(low)) - int(np.min(low))
    assert enhanced_range > original_range


def test_deskew_removes_small_rotation() -> None:
    gray = to_grayscale(_rotated_strip(4.0))

    corrected = deskew(gray, max_angle=15.0)

    assert abs(estimate_skew_angle(corrected, max_angle=15.0)) < 0.5


def test_deskew_leaves_straight_image_unchanged() -> None:
    gray = to_grayscale(_text_strip())

    result = deskew(gray, max_angle=15.0)

    assert np.array_equal(result, gray)


def test_deskew_ignores_angles_above_limit() -> None:
    gray = to_grayscale(_rotated_strip(30.0))

    assert estimate_skew_angle(gray, max_angle=15.0) == 0.0


def test_pipeline_applies_steps_in_order() -> None:
    result = run_pipeline(_text_strip(), get_preset("denoise_adaptive"))

    assert result.applied_steps == ("grayscale", "median_blur", "adaptive_threshold")
    assert result.image.ndim == 2


def test_empty_preset_returns_original_image() -> None:
    image = _text_strip()

    result = run_pipeline(image, get_preset("none"))

    assert result.applied_steps == ()
    assert np.array_equal(result.image, image)


def test_pipeline_rejects_unknown_step() -> None:
    with pytest.raises(ValueError):
        run_pipeline(_text_strip(), [{"name": "sharpen", "params": {}}])


def test_unknown_preset_is_rejected() -> None:
    with pytest.raises(ValueError):
        get_preset("tidak_ada")


@pytest.mark.parametrize("preset", sorted(PRESETS))
def test_every_preset_runs_on_color_image(preset: str) -> None:
    result = run_pipeline(_text_strip(), get_preset(preset))

    assert result.image.shape[:2] == (200, 600)
