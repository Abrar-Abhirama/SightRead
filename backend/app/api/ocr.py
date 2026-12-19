import time
from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, UploadFile
from starlette.concurrency import run_in_threadpool

from app.core.config import Settings, get_settings
from app.core.errors import AppError
from app.schemas.ocr import ImageInfo, OcrExtractResponse
from app.services.image_processing.pipeline import PRESETS, get_preset, run_pipeline
from app.services.image_processing.validation import validate_image
from app.services.ocr.base import OcrEngine
from app.services.ocr.tesseract_engine import TesseractEngine

router = APIRouter(prefix="/api/ocr", tags=["ocr"])


def get_ocr_engine(settings: Annotated[Settings, Depends(get_settings)]) -> OcrEngine:
    return TesseractEngine(languages=settings.ocr_languages)


@router.post("/extract", response_model=OcrExtractResponse)
async def extract_text(
    file: Annotated[UploadFile, File()],
    settings: Annotated[Settings, Depends(get_settings)],
    engine: Annotated[OcrEngine, Depends(get_ocr_engine)],
    preprocessing: Annotated[str, Form()] = "none",
) -> OcrExtractResponse:
    if preprocessing not in PRESETS:
        raise AppError(400, "unknown_preprocessing", "Preset preprocessing tidak dikenal.")

    data = await file.read(settings.max_upload_bytes + 1)
    validated = await run_in_threadpool(validate_image, data, settings.max_upload_bytes)

    started = time.perf_counter()
    prepared = await run_in_threadpool(run_pipeline, validated.pixels, get_preset(preprocessing))
    try:
        output = await run_in_threadpool(engine.recognize, prepared.image)
    except Exception as exc:
        raise AppError(500, "ocr_failed", "Mesin OCR gagal memproses gambar.") from exc
    processing_ms = round((time.perf_counter() - started) * 1000)

    if not output.text:
        raise AppError(422, "no_text_detected", "Tidak ada teks yang terdeteksi pada gambar.")

    return OcrExtractResponse(
        text=output.text,
        confidence=output.confidence,
        processing_ms=processing_ms,
        engine=engine.name,
        preprocessing=preprocessing,
        engine_version=engine.version,
        image=ImageInfo(
            format=validated.info.format,
            width=validated.info.width,
            height=validated.info.height,
        ),
    )
