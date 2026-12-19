from dataclasses import dataclass


@dataclass(frozen=True)
class NewsSource:
    id: str
    name: str
    feed_url: str
    default_category: str | None
    category_from_link_path: bool


NEWS_SOURCES: tuple[NewsSource, ...] = (
    NewsSource(
        id="cnn-indonesia",
        name="CNN Indonesia",
        feed_url="https://www.cnnindonesia.com/rss",
        default_category=None,
        category_from_link_path=True,
    ),
    NewsSource(
        id="tempo-nasional",
        name="Tempo",
        feed_url="https://rss.tempo.co/nasional",
        default_category="Nasional",
        category_from_link_path=False,
    ),
    NewsSource(
        id="tempo-bisnis",
        name="Tempo",
        feed_url="https://rss.tempo.co/bisnis",
        default_category="Bisnis",
        category_from_link_path=False,
    ),
)
