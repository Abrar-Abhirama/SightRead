from pathlib import Path

from fastapi.testclient import TestClient

from app.api.news import get_news_service
from app.main import create_app
from app.services.news.cache import TtlCache
from app.services.news.rss_client import NewsFeedError
from app.services.news.service import NewsService, NewsSnapshot
from app.services.news.sources import NewsSource

FIXTURES = Path(__file__).parent.parent / "fixtures" / "news"
SOURCES = (
    NewsSource("cnn", "CNN Indonesia", "https://cnn.test/rss", None, True),
    NewsSource("tempo", "Tempo", "https://tempo.test/rss", "Nasional", False),
)


def _client(feeds: dict[str, bytes | Exception]) -> TestClient:
    def fetch(url: str) -> bytes:
        value = feeds[url]
        if isinstance(value, Exception):
            raise value
        return value

    service = NewsService(
        sources=SOURCES,
        fetch=fetch,
        cache=TtlCache[NewsSnapshot](ttl_seconds=600),
    )
    app = create_app()
    app.dependency_overrides[get_news_service] = lambda: service
    return TestClient(app)


def _feeds() -> dict[str, bytes | Exception]:
    return {
        "https://cnn.test/rss": (FIXTURES / "cnn_sample.xml").read_bytes(),
        "https://tempo.test/rss": (FIXTURES / "tempo_sample.xml").read_bytes(),
    }


def test_lists_articles_with_categories() -> None:
    response = _client(_feeds()).get("/api/news")

    assert response.status_code == 200
    body = response.json()
    assert body["articles"]
    assert "Nasional" in body["categories"]
    assert body["source_errors"] == []


def test_categories_stay_complete_when_filtered() -> None:
    body = _client(_feeds()).get("/api/news", params={"category": "Olahraga"}).json()

    assert "Nasional" in body["categories"]
    assert "Olahraga" in body["categories"]


def test_filters_by_category_and_query() -> None:
    client = _client(_feeds())

    by_category = client.get("/api/news", params={"category": "Olahraga"}).json()
    assert [article["title"] for article in by_category["articles"]] == [
        "Tim Nasional Latihan Pagi Ini"
    ]

    by_query = client.get("/api/news", params={"q": "dewan"}).json()
    assert [article["title"] for article in by_query["articles"]] == ["Rapat Kerja Dewan Ditunda"]


def test_article_detail_and_not_found() -> None:
    client = _client(_feeds())
    article_id = client.get("/api/news").json()["articles"][0]["id"]

    detail = client.get(f"/api/news/{article_id}")
    assert detail.status_code == 200
    assert detail.json()["id"] == article_id

    missing = client.get("/api/news/tidak-ada")
    assert missing.status_code == 404
    assert missing.json()["error"]["code"] == "article_not_found"


def test_reports_partial_source_failure() -> None:
    feeds = _feeds()
    feeds["https://tempo.test/rss"] = NewsFeedError("down")

    response = _client(feeds).get("/api/news")

    assert response.status_code == 200
    assert response.json()["source_errors"] == ["tempo"]


def test_returns_502_when_every_source_fails() -> None:
    feeds: dict[str, bytes | Exception] = {
        "https://cnn.test/rss": NewsFeedError("down"),
        "https://tempo.test/rss": NewsFeedError("down"),
    }

    response = _client(feeds).get("/api/news")

    assert response.status_code == 502
    assert response.json()["error"]["code"] == "news_unavailable"


def test_rejects_overlong_search_query() -> None:
    response = _client(_feeds()).get("/api/news", params={"q": "a" * 101})

    assert response.status_code == 422
