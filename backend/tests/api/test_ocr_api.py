from collections.abc import Callable, Iterator
from pathlib import Path

import numpy as np
import pytest
from fastapi.testclient import TestClient
from httpx import Response

from app.api.ocr import get_ocr_engine
from app.core.config import Settings, get_settings
from app.main import create_app
from app.services.ocr.base import OcrEngine, OcrOutput

FIXTURES = Path(__file__).parent.parent / "fixtures"


class FakeEngine:
    name = "fake"
    version = "1.0"

    def __init__(self, text: str, confidence: float | None = 0.9) -> None:
        self.text = text
        self.confidence = confidence

    def recognize(self, image: np.ndarray) -> OcrOutput:
        return OcrOutput(text=self.text, confidence=self.confidence)


ClientFactory = Callable[..., TestClient]


@pytest.fixture
def make_client() -> Iterator[ClientFactory]:
    app = create_app()

    def configure(
        engine: OcrEngine | None = None,
        settings: Settings | None = None,
    ) -> TestClient:
        app.dependency_overrides.clear()
        if engine is not None:
            app.dependency_overrides[get_ocr_engine] = lambda: engine
        if settings is not None:
            app.dependency_overrides[get_settings] = lambda: settings
        return TestClient(app)

    yield configure
    app.dependency_overrides.clear()


def _upload(client: TestClient, name: str, content: bytes, mime: str) -> Response:
    response: Response = client.post("/api/ocr/extract", files={"file": (name, content, mime)})
    return response


def test_extract_returns_text_and_metadata(make_client: ClientFactory) -> None:
    client = make_client(engine=FakeEngine("OBAT PARACETAMOL", confidence=0.87))
    data = (FIXTURES / "label_clear.png").read_bytes()

    response = _upload(client, "label.png", data, "image/png")

    assert response.status_code == 200
    body = response.json()
    assert body["text"] == "OBAT PARACETAMOL"
    assert body["confidence"] == 0.87
    assert body["engine"] == "fake"
    assert body["engine_version"] == "1.0"
    assert body["image"] == {"format": "PNG", "width": 1100, "height": 330}
    assert isinstance(body["processing_ms"], int)


def test_extract_reports_missing_text(make_client: ClientFactory) -> None:
    client = make_client(engine=FakeEngine("", confidence=None))
    data = (FIXTURES / "label_clear.png").read_bytes()

    response = _upload(client, "label.png", data, "image/png")

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "no_text_detected"


def test_extract_rejects_unsupported_file(make_client: ClientFactory) -> None:
    client = make_client(engine=FakeEngine("x"))

    response = _upload(client, "notes.txt", b"halo dunia", "text/plain")

    assert response.status_code == 400
    assert response.json()["error"]["code"] == "unsupported_format"


def test_extract_rejects_oversized_file(make_client: ClientFactory) -> None:
    client = make_client(
        engine=FakeEngine("x"),
        settings=Settings(max_upload_bytes=100),
    )
    data = (FIXTURES / "label_clear.png").read_bytes()

    response = _upload(client, "label.png", data, "image/png")

    assert response.status_code == 413
    assert response.json()["error"]["code"] == "file_too_large"


def test_extract_rejects_empty_upload(make_client: ClientFactory) -> None:
    client = make_client(engine=FakeEngine("x"))

    response = _upload(client, "empty.png", b"", "image/png")

    assert response.status_code == 400
    assert response.json()["error"]["code"] == "empty_file"


def test_extract_applies_known_preprocessing_preset(make_client: ClientFactory) -> None:
    client = make_client(engine=FakeEngine("OBAT"))
    data = (FIXTURES / "label_clear.png").read_bytes()

    response = client.post(
        "/api/ocr/extract",
        data={"preprocessing": "denoise_adaptive"},
        files={"file": ("label.png", data, "image/png")},
    )

    assert response.status_code == 200
    assert response.json()["preprocessing"] == "denoise_adaptive"


def test_extract_rejects_unknown_preprocessing_preset(make_client: ClientFactory) -> None:
    client = make_client(engine=FakeEngine("OBAT"))
    data = (FIXTURES / "label_clear.png").read_bytes()

    response = client.post(
        "/api/ocr/extract",
        data={"preprocessing": "tidak_ada"},
        files={"file": ("label.png", data, "image/png")},
    )

    assert response.status_code == 400
    assert response.json()["error"]["code"] == "unknown_preprocessing"


class FailingEngine:
    name = "failing"
    version = "0.0"

    def recognize(self, image: np.ndarray) -> OcrOutput:
        raise RuntimeError("engine crashed")


def test_extract_reports_engine_failure_as_structured_error(
    make_client: ClientFactory,
) -> None:
    client = make_client(engine=FailingEngine())

    response = _upload(
        client, "label.png", (FIXTURES / "label_clear.png").read_bytes(), "image/png"
    )

    assert response.status_code == 500
    assert response.json()["error"]["code"] == "ocr_failed"
