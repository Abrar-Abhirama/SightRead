from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_prefix="SIGHTREAD_",
        env_file=("../.env", ".env"),
        extra="ignore",
    )

    app_name: str = "SightRead API"
    app_version: str = "0.1.0"
    cors_origins: list[str] = ["http://localhost:3000"]
    max_upload_bytes: int = 5 * 1024 * 1024
    ocr_languages: str = "ind+eng"
    news_cache_ttl_seconds: float = 600.0


@lru_cache
def get_settings() -> Settings:
    return Settings()
