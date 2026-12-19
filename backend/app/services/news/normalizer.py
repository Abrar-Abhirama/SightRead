import html
import re
from dataclasses import dataclass
from datetime import UTC
from email.utils import parsedate_to_datetime
from hashlib import sha256
from urllib.parse import urlparse

from app.services.news.parser import RawItem
from app.services.news.sources import NewsSource

TAG_PATTERN = re.compile(r"<[^>]+>")
WHITESPACE_PATTERN = re.compile(r"\s+")
MAX_SUMMARY_CHARS = 400


@dataclass(frozen=True)
class NewsArticle:
    id: str
    title: str
    summary: str
    source_id: str
    source_name: str
    category: str
    url: str
    published_at: str | None


def clean_text(raw: str) -> str:
    without_tags = TAG_PATTERN.sub(" ", raw)
    unescaped = html.unescape(without_tags)
    return WHITESPACE_PATTERN.sub(" ", unescaped).strip()


def article_id_for(url: str) -> str:
    return sha256(url.encode("utf-8")).hexdigest()[:16]


def category_from_link(link: str) -> str | None:
    segments = [segment for segment in urlparse(link).path.split("/") if segment]
    if not segments:
        return None
    return segments[0].replace("-", " ").title()


def parse_published(value: str) -> str | None:
    if not value:
        return None
    try:
        moment = parsedate_to_datetime(value)
    except (TypeError, ValueError):
        return None
    if moment.tzinfo is None:
        moment = moment.replace(tzinfo=UTC)
    return moment.astimezone(UTC).isoformat(timespec="seconds")


def normalize_item(item: RawItem, source: NewsSource) -> NewsArticle | None:
    summary_source = item.content or item.description
    summary = clean_text(summary_source)
    if len(summary) > MAX_SUMMARY_CHARS:
        summary = summary[: MAX_SUMMARY_CHARS - 1].rstrip() + "…"

    category = source.default_category
    if source.category_from_link_path:
        category = category_from_link(item.link)
    if category is None:
        category = "Umum"

    url = item.link
    if not url.startswith(("http://", "https://")):
        return None

    return NewsArticle(
        id=article_id_for(url),
        title=clean_text(item.title),
        summary=summary,
        source_id=source.id,
        source_name=source.name,
        category=category,
        url=url,
        published_at=parse_published(item.published),
    )
