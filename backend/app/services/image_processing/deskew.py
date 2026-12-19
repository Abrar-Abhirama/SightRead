import cv2
import numpy as np

MIN_FOREGROUND_POINTS = 50


def estimate_skew_angle(image: np.ndarray, max_angle: float = 15.0) -> float:
    inverted = cv2.threshold(image, 0, 255, cv2.THRESH_BINARY_INV | cv2.THRESH_OTSU)[1]
    points = np.column_stack(np.where(inverted > 0))[:, ::-1].astype(np.float32)
    if points.shape[0] < MIN_FOREGROUND_POINTS:
        return 0.0

    angle = float(cv2.minAreaRect(points)[-1])
    if angle < -45.0:
        angle = -(90.0 + angle)
    else:
        angle = -angle

    if abs(angle) > max_angle:
        return 0.0
    return -angle


def deskew(image: np.ndarray, max_angle: float = 15.0) -> np.ndarray:
    angle = estimate_skew_angle(image, max_angle=max_angle)
    if abs(angle) < 0.05:
        return image.copy()

    height, width = image.shape[:2]
    matrix = cv2.getRotationMatrix2D((width / 2.0, height / 2.0), angle, 1.0)
    return cv2.warpAffine(
        image,
        matrix,
        (width, height),
        flags=cv2.INTER_CUBIC,
        borderMode=cv2.BORDER_CONSTANT,
        borderValue=255,
    )
