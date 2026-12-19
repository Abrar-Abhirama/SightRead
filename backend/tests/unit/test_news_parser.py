from pathlib import Path

import pytest

from app.services.news.parser import FeedParseError, parse_rss

FIXTURES = Path(__file__).parent.parent / "fixtures" / "news"


def test_parses_items_and_skips_incomplete_ones() -> None:
    items = parse_rss((FIXTURES / "cnn_sample.xml").read_bytes())

    assert [item.title for item in items] == [
        "Harga Pangan Naik Jelang Natal",
        "Tim Nasional Latihan Pagi Ini",
    ]
    assert items[0].content.startswith("Harga beras")
    assert items[1].content == ""


def test_rejects_non_xml_payload() -> None:
    with pytest.raises(FeedParseError):
        parse_rss(b"<html><body>bukan rss")


def test_rejects_feed_without_channel() -> None:
    with pytest.raises(FeedParseError):
        parse_rss(b"<rss version='2.0'></rss>")


def test_rejects_entity_expansion_payload() -> None:
    payload = b"""<?xml version="1.0"?>
<!DOCTYPE rss [<!ENTITY a "aaaaaaaaaa"><!ENTITY b "&a;&a;&a;&a;&a;&a;&a;&a;&a;&a;">]>
<rss version="2.0"><channel><item><title>&b;</title><link>https://x.test/a</link></item></channel></rss>"""

    with pytest.raises(FeedParseError):
        parse_rss(payload)
