from pydantic import BaseModel


class NewsArticleSchema(BaseModel):
    id: str
    title: str
    summary: str
    source_id: str
    source_name: str
    category: str
    url: str
    published_at: str | None


class NewsListResponse(BaseModel):
    articles: list[NewsArticleSchema]
    categories: list[str]
    source_errors: list[str]
