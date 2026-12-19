from pathlib import Path

import httpx
import pytest

from app.core.errors import AppError
from app.services.news.cache import TtlCache
from app.services.news.deduplicate import deduplicate
from app.services.news.normalizer import NewsArticle
from app.services.news.rss_client import NewsFeedError, build_client, fetch_feed
from app.services.news.service import NewsService, NewsSnapshot
from app.services.news.sources import NewsSource

FIXTURES = Path(__file__).parent.parent / "fixtures" / "news"

SOURCES = (
    NewsSource("cnn", "CNN Indonesia", "https://cnn.test/rss", None, True),
    NewsSource("tempo", "Tempo", "https://tempo.test/rss", "Nasional", False),
)


class FakeClock:
    def __init__(self) -> None:
        self.now = 0.0

    def __call__(self) -> float:
        return self.now


def _service(feeds: dict[str, bytes | Exception], clock: FakeClock | None = None) -> NewsService:
    def fetch(url: str) -> bytes:
        value = feeds[url]
        if isinstance(value, Exception):
            raise value
        return value

    cache: TtlCache[NewsSnapshot] = TtlCache(ttl_seconds=600, clock=clock or FakeClock())
    return NewsService(sources=SOURCES, fetch=fetch, cache=cache)


def _feeds() -> dict[str, bytes | Exception]:
    return {
        "https://cnn.test/rss": (FIXTURES / "cnn_sample.xml").read_bytes(),
        "https://tempo.test/rss": (FIXTURES / "tempo_sample.xml").read_bytes(),
    }


def test_merges_sources_newest_first_and_drops_duplicate_titles() -> None:
    snapshot = _service(_feeds()).snapshot()

    titles = [article.title for article in snapshot.articles]
    assert titles[0] == "Harga Pangan Naik Jelang Natal"
    assert titles.count("Harga Pangan Naik Jelang Natal") == 1
    assert "Rapat Kerja Dewan Ditunda" in titles
    assert snapshot.source_errors == ()


def test_partial_source_failure_is_reported_not_fatal() -> None:
    feeds = _feeds()
    feeds["https://tempo.test/rss"] = NewsFeedError("timeout")

    snapshot = _service(feeds).snapshot()

    assert snapshot.source_errors == ("tempo",)
    assert all(article.source_id == "cnn" for article in snapshot.articles)


def test_all_sources_failing_raises_news_unavailable() -> None:
    feeds: dict[str, bytes | Exception] = {
        "https://cnn.test/rss": NewsFeedError("down"),
        "https://tempo.test/rss": NewsFeedError("down"),
    }

    with pytest.raises(AppError) as exc:
        _service(feeds).snapshot()

    assert exc.value.code == "news_unavailable"
    assert exc.value.status_code == 502


def test_filters_by_category_and_search_query() -> None:
    service = _service(_feeds())

    nasional = service.list_articles(category="Nasional")
    assert nasional.articles
    assert all(article.category == "Nasional" for article in nasional.articles)

    matches = service.list_articles(query="latihan")
    assert [article.title for article in matches.articles] == ["Tim Nasional Latihan Pagi Ini"]


def test_article_lookup_by_id() -> None:
    service = _service(_feeds())
    first = service.snapshot().articles[0]

    assert service.get_article(first.id) == first
    assert service.get_article("tidak-ada") is None


def test_snapshot_is_cached_until_ttl_expires() -> None:
    clock = FakeClock()
    calls: list[str] = []
    feeds = _feeds()

    def counting_fetch(url: str) -> bytes:
        calls.append(url)
        value = feeds[url]
        if isinstance(value, Exception):
            raise value
        return value

    cache: TtlCache[NewsSnapshot] = TtlCache(ttl_seconds=600, clock=clock)
    service = NewsService(sources=SOURCES, fetch=counting_fetch, cache=cache)

    service.snapshot()
    service.snapshot()
    assert len(calls) == len(SOURCES)

    clock.now = 601
    service.snapshot()
    assert len(calls) == 2 * len(SOURCES)


def test_deduplicate_removes_same_url_and_same_title() -> None:
    base = NewsArticle("1", "Judul", "a", "s", "S", "Umum", "https://x.test/1", None)
    same_url = NewsArticle("1", "Lain", "b", "s", "S", "Umum", "https://x.test/1", None)
    same_title = NewsArticle("2", "judul  ", "c", "s", "S", "Umum", "https://x.test/2", None)

    assert [article.id for article in deduplicate([base, same_url, same_title])] == ["1"]


def test_fetch_feed_rejects_http_errors() -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(500)

    client = httpx.Client(transport=httpx.MockTransport(handler))

    with pytest.raises(NewsFeedError):
        fetch_feed("https://cnn.test/rss", client=client)


def test_fetch_feed_returns_body_on_success() -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        assert "SightRead" in request.headers["user-agent"]
        return httpx.Response(200, content=b"<rss/>")

    client = build_client(transport=httpx.MockTransport(handler))

    assert fetch_feed("https://cnn.test/rss", client=client) == b"<rss/>"
