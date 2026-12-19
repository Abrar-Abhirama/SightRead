import argparse
import csv
import hashlib
import json
import platform
import subprocess
import sys
from datetime import UTC, datetime
from pathlib import Path
from statistics import mean, median
from time import perf_counter
from typing import Any

import cv2
import numpy as np
import pytesseract

REPO_ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO_ROOT / "backend"))
sys.path.insert(0, str(REPO_ROOT / "research"))

from evaluation.metrics import character_error_rate, word_error_rate

from app.core.errors import AppError
from app.services.image_processing.pipeline import run_pipeline
from app.services.image_processing.validation import validate_image
from app.services.ocr.base import OcrEngine
from app.services.ocr.easyocr_engine import EasyOcrEngine
from app.services.ocr.tesseract_engine import TesseractEngine

MAX_UPLOAD_BYTES = 5 * 1024 * 1024
PER_IMAGE_FIELDS = [
    "experiment",
    "document",
    "category",
    "condition",
    "status",
    "error_code",
    "reference_chars",
    "cer",
    "wer",
    "processing_ms",
    "confidence",
]


def load_manifest(images_dir: Path) -> list[dict[str, str]]:
    with (images_dir / "manifest.csv").open(encoding="utf-8") as handle:
        return list(csv.DictReader(handle))


def sha256_of_files(paths: list[Path]) -> str:
    digest = hashlib.sha256()
    for path in sorted(paths):
        digest.update(path.name.encode("utf-8"))
        digest.update(path.read_bytes())
    return digest.hexdigest()


def git_commit() -> str | None:
    try:
        result = subprocess.run(
            ["git", "rev-parse", "HEAD"],
            cwd=REPO_ROOT,
            capture_output=True,
            text=True,
            check=True,
        )
    except (OSError, subprocess.CalledProcessError):
        return None
    return result.stdout.strip()


def build_engine(ocr_config: dict[str, Any]) -> OcrEngine:
    engine_name = str(ocr_config["engine"])
    if engine_name == "tesseract":
        return TesseractEngine(languages=str(ocr_config["languages"]))
    if engine_name == "easyocr":
        return EasyOcrEngine(languages=list(ocr_config["languages"]))
    raise ValueError(f"Engine OCR tidak dikenal: {engine_name}")


def run_document(
    engine: OcrEngine,
    image_bytes: bytes,
    reference: str,
    steps: list[dict[str, Any]],
) -> tuple[str, str, str | None, float | None, float]:
    started = perf_counter()
    status = "ok"
    error_code = ""
    predicted = ""
    confidence: float | None = None
    try:
        validated = validate_image(image_bytes, MAX_UPLOAD_BYTES)
        prepared = run_pipeline(validated.pixels, steps)
        output = engine.recognize(prepared.image)
        predicted = output.text
        confidence = output.confidence
        if not predicted:
            status = "failed"
            error_code = "no_text_detected"
    except AppError as exc:
        status = "failed"
        error_code = exc.code
    elapsed_ms = (perf_counter() - started) * 1000.0
    return status, error_code, predicted, confidence, elapsed_ms


def run_experiment(config_path: Path, results_root: Path) -> Path:
    config = json.loads(config_path.read_text(encoding="utf-8"))
    experiment_id = str(config["id"])
    images_dir = REPO_ROOT / config["dataset"]["images"]
    ground_truth_dir = REPO_ROOT / config["dataset"]["ground_truth"]
    steps: list[dict[str, Any]] = config["preprocessing"]

    engine = build_engine(config["ocr"])
    manifest = load_manifest(images_dir)
    output_dir = results_root / experiment_id
    predictions_dir = output_dir / "predictions"
    predictions_dir.mkdir(parents=True, exist_ok=True)

    rows: list[dict[str, Any]] = []
    for entry in manifest:
        document = entry["id"]
        image_bytes = (images_dir / f"{document}.png").read_bytes()
        reference = (ground_truth_dir / f"{document}.txt").read_text(encoding="utf-8")

        status, error_code, predicted, confidence, elapsed_ms = run_document(
            engine, image_bytes, reference, steps
        )
        (predictions_dir / f"{document}.txt").write_text(predicted, encoding="utf-8")

        rows.append(
            {
                "experiment": experiment_id,
                "document": document,
                "category": entry["category"],
                "condition": entry["condition"],
                "status": status,
                "error_code": error_code,
                "reference_chars": len(reference.strip()),
                "cer": round(character_error_rate(reference, predicted), 4),
                "wer": round(word_error_rate(reference, predicted), 4),
                "processing_ms": round(elapsed_ms, 2),
                "confidence": "" if confidence is None else confidence,
            }
        )

    with (output_dir / "per_image.csv").open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=PER_IMAGE_FIELDS)
        writer.writeheader()
        writer.writerows(rows)

    cers = [float(row["cer"]) for row in rows]
    wers = [float(row["wer"]) for row in rows]
    times = [float(row["processing_ms"]) for row in rows]
    successes = sum(1 for row in rows if row["status"] == "ok")
    summary = {
        "experiment": experiment_id,
        "description": config.get("description", ""),
        "documents": len(rows),
        "success_rate": round(successes / len(rows) * 100.0, 2),
        "mean_cer": round(mean(cers), 4),
        "median_cer": round(median(cers), 4),
        "mean_wer": round(mean(wers), 4),
        "mean_processing_ms": round(mean(times), 2),
    }

    metadata = {
        "summary": summary,
        "config": config,
        "run_at_utc": datetime.now(UTC).isoformat(timespec="seconds"),
        "code_commit": git_commit(),
        "dataset_sha256": sha256_of_files(
            list(images_dir.glob("*.png")) + [images_dir / "manifest.csv"]
        ),
        "ground_truth_sha256": sha256_of_files(list(ground_truth_dir.glob("*.txt"))),
        "versions": {
            "python": platform.python_version(),
            "platform": platform.platform(),
            "opencv": cv2.__version__,
            "numpy": np.__version__,
            "pytesseract": pytesseract.__version__,
            "ocr_engine": engine.name,
            "ocr_engine_version": engine.version,
        },
    }
    (output_dir / "summary.json").write_text(
        json.dumps(metadata, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    return output_dir


def main() -> None:
    parser = argparse.ArgumentParser(description="Run one OCR preprocessing experiment.")
    parser.add_argument("config", type=Path)
    parser.add_argument("--results", type=Path, default=REPO_ROOT / "research" / "results")
    arguments = parser.parse_args()

    output_dir = run_experiment(arguments.config, arguments.results)
    summary = json.loads((output_dir / "summary.json").read_text(encoding="utf-8"))["summary"]
    print(json.dumps(summary, ensure_ascii=False))


if __name__ == "__main__":
    main()
