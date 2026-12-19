from functools import lru_cache
from typing import Annotated

from fastapi import APIRouter, Depends, Query
from starlette.concurrency import run_in_threadpool

from app.core.config import Settings, get_settings
from app.core.errors import AppError
from app.schemas.news import NewsArticleSchema, NewsListResponse
from app.services.news.cache import TtlCache
from app.services.news.rss_client import fetch_feed
from app.services.news.service import NewsService, NewsSnapshot, categories_of
from app.services.news.sources import NEWS_SOURCES

router = APIRouter(prefix="/api/news", tags=["news"])


@lru_cache
def _shared_news_service(ttl_seconds: float) -> NewsService:
    return NewsService(
        sources=NEWS_SOURCES,
        fetch=fetch_feed,
        cache=TtlCache[NewsSnapshot](ttl_seconds=ttl_seconds),
    )


def get_news_service(settings: Annotated[Settings, Depends(get_settings)]) -> NewsService:
    return _shared_news_service(settings.news_cache_ttl_seconds)


@router.get("", response_model=NewsListResponse)
async def list_news(
    service: Annotated[NewsService, Depends(get_news_service)],
    category: Annotated[str | None, Query(max_length=60)] = None,
    q: Annotated[str | None, Query(max_length=100)] = None,
) -> NewsListResponse:
    filtered = await run_in_threadpool(service.list_articles, category, q)
    full = await run_in_threadpool(service.snapshot)
    articles = [NewsArticleSchema(**article.__dict__) for article in filtered.articles]
    return NewsListResponse(
        articles=articles,
        categories=categories_of(full.articles),
        source_errors=list(full.source_errors),
    )


@router.get("/{article_id}", response_model=NewsArticleSchema)
async def get_news_article(
    article_id: str,
    service: Annotated[NewsService, Depends(get_news_service)],
) -> NewsArticleSchema:
    article = await run_in_threadpool(service.get_article, article_id)
    if article is None:
        raise AppError(404, "article_not_found", "Artikel tidak ditemukan.")
    return NewsArticleSchema(**article.__dict__)
