from collections.abc import Iterable

from app.services.news.normalizer import NewsArticle


def deduplicate(articles: Iterable[NewsArticle]) -> list[NewsArticle]:
    seen_ids: set[str] = set()
    seen_titles: set[str] = set()
    unique: list[NewsArticle] = []
    for article in articles:
        title_key = " ".join(article.title.lower().split())
        if article.id in seen_ids or title_key in seen_titles:
            continue
        seen_ids.add(article.id)
        seen_titles.add(title_key)
        unique.append(article)
    return unique
