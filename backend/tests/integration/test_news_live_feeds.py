import os

import pytest

from app.services.news.normalizer import normalize_item
from app.services.news.parser import parse_rss
from app.services.news.rss_client import fetch_feed
from app.services.news.sources import NEWS_SOURCES, NewsSource

pytestmark = pytest.mark.skipif(
    os.environ.get("SIGHTREAD_LIVE_NEWS") != "1",
    reason="Tes ini mengakses internet. Jalankan dengan SIGHTREAD_LIVE_NEWS=1.",
)


@pytest.mark.parametrize("source", NEWS_SOURCES, ids=lambda source: source.id)
def test_live_feed_parses_into_articles(source: NewsSource) -> None:
    items = parse_rss(fetch_feed(source.feed_url))

    articles = [article for item in items if (article := normalize_item(item, source))]

    assert len(articles) >= 5
    assert all(article.url.startswith("https://") for article in articles)
    assert all(article.title for article in articles)
