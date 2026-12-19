import httpx

from app.core.errors import AppError

USER_AGENT = "SightRead/0.1 (aplikasi pembaca berita untuk penyandang low vision; permintaan RSS)"
REQUEST_TIMEOUT_SECONDS = 8.0
MAX_FEED_BYTES = 2 * 1024 * 1024


class NewsFeedError(Exception):
    pass


def build_client(transport: httpx.BaseTransport | None = None) -> httpx.Client:
    return httpx.Client(
        timeout=REQUEST_TIMEOUT_SECONDS,
        follow_redirects=True,
        headers={"User-Agent": USER_AGENT, "Accept": "application/rss+xml, application/xml;q=0.9"},
        transport=transport,
    )


def fetch_feed(url: str, client: httpx.Client | None = None) -> bytes:
    owns_client = client is None
    http = client or build_client()
    try:
        response = http.get(url)
        response.raise_for_status()
        content = response.content
    except httpx.HTTPError as exc:
        raise NewsFeedError(str(exc)) from exc
    finally:
        if owns_client:
            http.close()

    if len(content) > MAX_FEED_BYTES:
        raise NewsFeedError("Ukuran feed melebihi batas")
    return content


def news_unavailable_error() -> AppError:
    return AppError(502, "news_unavailable", "Berita tidak dapat diambil dari sumber saat ini.")
