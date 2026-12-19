from collections.abc import Callable, Iterable
from dataclasses import dataclass

from app.services.news.cache import TtlCache
from app.services.news.deduplicate import deduplicate
from app.services.news.normalizer import NewsArticle, normalize_item
from app.services.news.parser import FeedParseError, parse_rss
from app.services.news.rss_client import NewsFeedError, news_unavailable_error
from app.services.news.sources import NewsSource

SNAPSHOT_KEY = "all-sources"


@dataclass(frozen=True)
class NewsSnapshot:
    articles: tuple[NewsArticle, ...]
    source_errors: tuple[str, ...]


class NewsService:
    def __init__(
        self,
        sources: Iterable[NewsSource],
        fetch: Callable[[str], bytes],
        cache: TtlCache[NewsSnapshot],
    ) -> None:
        self._sources = tuple(sources)
        self._fetch = fetch
        self._cache = cache

    def snapshot(self) -> NewsSnapshot:
        return self._cache.get_or_set(SNAPSHOT_KEY, self._load)

    def list_articles(self, category: str | None = None, query: str | None = None) -> NewsSnapshot:
        snapshot = self.snapshot()
        articles = [
            article
            for article in snapshot.articles
            if (category is None or article.category == category)
            and (query is None or _matches(article, query))
        ]
        return NewsSnapshot(articles=tuple(articles), source_errors=snapshot.source_errors)

    def get_article(self, article_id: str) -> NewsArticle | None:
        for article in self.snapshot().articles:
            if article.id == article_id:
                return article
        return None

    def _load(self) -> NewsSnapshot:
        collected: list[NewsArticle] = []
        errors: list[str] = []
        succeeded = 0
        for source in self._sources:
            try:
                items = parse_rss(self._fetch(source.feed_url))
            except (NewsFeedError, FeedParseError):
                errors.append(source.id)
                continue
            succeeded += 1
            for item in items:
                article = normalize_item(item, source)
                if article is not None:
                    collected.append(article)

        if succeeded == 0:
            raise news_unavailable_error()

        ordered = sorted(
            collected,
            key=lambda article: (article.published_at is not None, article.published_at or ""),
            reverse=True,
        )
        return NewsSnapshot(articles=tuple(deduplicate(ordered)), source_errors=tuple(errors))


def categories_of(articles: Iterable[NewsArticle]) -> list[str]:
    return sorted({article.category for article in articles})


def _matches(article: NewsArticle, query: str) -> bool:
    needle = query.strip().lower()
    return needle in article.title.lower() or needle in article.summary.lower()
