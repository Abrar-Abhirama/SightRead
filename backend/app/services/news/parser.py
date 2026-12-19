from dataclasses import dataclass

from defusedxml import ElementTree

CONTENT_NS = "{http://purl.org/rss/1.0/modules/content/}"


@dataclass(frozen=True)
class RawItem:
    title: str
    link: str
    published: str
    description: str
    content: str


class FeedParseError(Exception):
    pass


def parse_rss(payload: bytes) -> list[RawItem]:
    try:
        root = ElementTree.fromstring(payload)
    except (ElementTree.ParseError, ValueError) as exc:
        raise FeedParseError("Feed bukan XML yang valid") from exc

    channel = root.find("channel")
    if channel is None:
        raise FeedParseError("Feed tidak memiliki elemen channel")

    items: list[RawItem] = []
    for element in channel.findall("item"):
        link = (element.findtext("link") or "").strip()
        title = (element.findtext("title") or "").strip()
        if not link or not title:
            continue
        items.append(
            RawItem(
                title=title,
                link=link,
                published=(element.findtext("pubDate") or "").strip(),
                description=element.findtext("description") or "",
                content=element.findtext(f"{CONTENT_NS}encoded") or "",
            )
        )
    return items
