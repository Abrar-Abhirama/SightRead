from typing import Final

ALLOWED_IMAGE_FORMATS: Final = frozenset({"JPEG", "PNG"})
MIN_IMAGE_SIDE: Final = 32
MAX_IMAGE_SIDE: Final = 6000
MAX_IMAGE_PIXELS: Final = 25_000_000
BLANK_IMAGE_STD_THRESHOLD: Final = 2.0
