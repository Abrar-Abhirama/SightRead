import cv2
import numpy as np


def adaptive_threshold(image: np.ndarray, block_size: int = 31, c: int = 10) -> np.ndarray:
    if block_size < 3 or block_size % 2 == 0:
        raise ValueError("block_size harus bilangan ganjil minimal 3")
    return cv2.adaptiveThreshold(
        image,
        255,
        cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY,
        block_size,
        c,
    )
