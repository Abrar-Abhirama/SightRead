from app.services.news.normalizer import (
    MAX_SUMMARY_CHARS,
    article_id_for,
    category_from_link,
    clean_text,
    normalize_item,
    parse_published,
)
from app.services.news.parser import RawItem
from app.services.news.sources import NEWS_SOURCES

CNN = NEWS_SOURCES[0]
TEMPO = NEWS_SOURCES[1]


def _raw(**overrides: str) -> RawItem:
    values = {
        "title": "Judul   Berita",
        "link": "https://www.cnnindonesia.com/ekonomi/2026/artikel-1",
        "published": "Sat, 19 Dec 2026 10:00:00 +0700",
        "description": "<b>Ringkasan</b> &amp; detail",
        "content": "",
    }
    values.update(overrides)
    return RawItem(**values)


def test_clean_text_removes_tags_and_unescapes_entities() -> None:
    assert clean_text("<p>Harga &amp; stok\n\nnaik</p>") == "Harga & stok naik"


def test_content_is_preferred_over_description() -> None:
    article = normalize_item(_raw(content="Isi ringkas dari feed"), CNN)

    assert article is not None
    assert article.summary == "Isi ringkas dari feed"


def test_long_summary_is_truncated() -> None:
    article = normalize_item(_raw(description="kata " * 200), CNN)

    assert article is not None
    assert len(article.summary) <= MAX_SUMMARY_CHARS
    assert article.summary.endswith("…")


def test_category_comes_from_link_path_for_cnn() -> None:
    assert category_from_link("https://www.cnnindonesia.com/ekonomi/2026/x") == "Ekonomi"
    assert category_from_link("https://www.cnnindonesia.com/") is None


def test_category_comes_from_source_for_tempo() -> None:
    article = normalize_item(_raw(link="https://nasional.tempo.co/read/1/x"), TEMPO)

    assert article is not None
    assert article.category == "Nasional"
    assert article.source_name == "Tempo"


def test_missing_category_falls_back_to_general() -> None:
    article = normalize_item(_raw(link="https://www.cnnindonesia.com/"), CNN)

    assert article is not None
    assert article.category == "Umum"


def test_published_date_is_converted_to_utc_iso() -> None:
    assert parse_published("Sat, 19 Dec 2026 10:00:00 +0700") == "2026-12-19T03:00:00+00:00"
    assert parse_published("bukan tanggal") is None
    assert parse_published("") is None


def test_non_http_links_are_rejected() -> None:
    assert normalize_item(_raw(link="javascript:alert(1)"), CNN) is None


def test_article_id_is_stable_per_url() -> None:
    url = "https://www.cnnindonesia.com/ekonomi/2026/x"

    assert article_id_for(url) == article_id_for(url)
    assert len(article_id_for(url)) == 16
