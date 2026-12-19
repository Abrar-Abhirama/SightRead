import cv2
import numpy as np


def median_blur(image: np.ndarray, ksize: int = 3) -> np.ndarray:
    _require_odd(ksize)
    return cv2.medianBlur(image, ksize)


def gaussian_blur(image: np.ndarray, ksize: int = 3) -> np.ndarray:
    _require_odd(ksize)
    return cv2.GaussianBlur(image, (ksize, ksize), 0)


def _require_odd(ksize: int) -> None:
    if ksize < 3 or ksize % 2 == 0:
        raise ValueError("ksize harus bilangan ganjil minimal 3")
