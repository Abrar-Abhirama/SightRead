from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from typing import Any

import numpy as np

from app.services.image_processing.adaptive import adaptive_threshold
from app.services.image_processing.contrast import enhance_contrast
from app.services.image_processing.denoise import gaussian_blur, median_blur
from app.services.image_processing.deskew import deskew
from app.services.image_processing.grayscale import to_grayscale
from app.services.image_processing.threshold import otsu_threshold

STEP_FUNCTIONS: dict[str, Any] = {
    "grayscale": to_grayscale,
    "median_blur": median_blur,
    "gaussian_blur": gaussian_blur,
    "otsu_threshold": otsu_threshold,
    "adaptive_threshold": adaptive_threshold,
    "clahe": enhance_contrast,
    "deskew": deskew,
}

ADAPTIVE_STEP: dict[str, Any] = {
    "name": "adaptive_threshold",
    "params": {"block_size": 31, "c": 10},
}

PRESETS: dict[str, tuple[dict[str, Any], ...]] = {
    "none": (),
    "grayscale_otsu": (
        {"name": "grayscale", "params": {}},
        {"name": "otsu_threshold", "params": {}},
    ),
    "denoise_adaptive": (
        {"name": "grayscale", "params": {}},
        {"name": "median_blur", "params": {"ksize": 3}},
        ADAPTIVE_STEP,
    ),
    "contrast_adaptive": (
        {"name": "grayscale", "params": {}},
        {"name": "clahe", "params": {"clip_limit": 2.0, "tile_grid": 8}},
        ADAPTIVE_STEP,
    ),
    "deskew_adaptive": (
        {"name": "grayscale", "params": {}},
        {"name": "deskew", "params": {"max_angle": 15.0}},
        ADAPTIVE_STEP,
    ),
}


@dataclass(frozen=True)
class PipelineResult:
    image: np.ndarray
    applied_steps: tuple[str, ...]


def run_pipeline(image: np.ndarray, steps: Sequence[Mapping[str, Any]]) -> PipelineResult:
    current = image
    applied: list[str] = []
    for step in steps:
        name = str(step["name"])
        function = STEP_FUNCTIONS.get(name)
        if function is None:
            raise ValueError(f"Langkah preprocessing tidak dikenal: {name}")
        params = dict(step.get("params", {}))
        current = function(current, **params)
        applied.append(name)
    return PipelineResult(image=current, applied_steps=tuple(applied))


def get_preset(name: str) -> tuple[dict[str, Any], ...]:
    if name not in PRESETS:
        raise ValueError(f"Preset preprocessing tidak dikenal: {name}")
    return PRESETS[name]
