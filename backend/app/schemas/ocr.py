from pydantic import BaseModel


class ImageInfo(BaseModel):
    format: str
    width: int
    height: int


class OcrExtractResponse(BaseModel):
    text: str
    confidence: float | None
    processing_ms: int
    engine: str
    preprocessing: str
    engine_version: str
    image: ImageInfo
