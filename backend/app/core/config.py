from pathlib import Path
from typing import Annotated
from urllib.parse import urlsplit

from pydantic import Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy.engine import make_url
from sqlalchemy.exc import ArgumentError

BACKEND_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_prefix="LOWCOST_",
        env_file=BACKEND_DIR / ".env",
        extra="ignore",
        hide_input_in_errors=True,
    )

    database_url: SecretStr | None = None
    migration_database_url: SecretStr | None = None
    cors_origins: list[str] = ["http://localhost:8081", "http://127.0.0.1:8081"]
    body_limit_bytes: Annotated[int, Field(ge=1024, le=65536)] = 8192
    rate_per_client: Annotated[int, Field(ge=1, le=10000)] = 120
    rate_global: Annotated[int, Field(ge=1, le=100000)] = 2000
    rate_window_seconds: Annotated[int, Field(ge=1, le=600)] = 60
    reports_enabled: bool = False

    @field_validator("database_url", "migration_database_url")
    @classmethod
    def validate_database(cls, value: SecretStr | None) -> SecretStr | None:
        if value is None:
            return value
        try:
            url = make_url(value.get_secret_value())
        except ArgumentError:
            raise ValueError("A PostgreSQL psycopg database URL is required.") from None
        if url.drivername != "postgresql+psycopg" or not url.database:
            raise ValueError("A PostgreSQL psycopg database URL is required.")
        return value

    @field_validator("cors_origins")
    @classmethod
    def validate_origins(cls, origins: list[str]) -> list[str]:
        for origin in origins:
            parsed = urlsplit(origin)
            if (
                parsed.scheme not in {"http", "https"}
                or not parsed.hostname
                or parsed.username is not None
                or parsed.password is not None
                or origin != f"{parsed.scheme}://{parsed.netloc}"
                or "*" in origin
                or any(char.isspace() for char in origin)
            ):
                raise ValueError("CORS origins must be exact HTTP or HTTPS origins.")
        return origins
