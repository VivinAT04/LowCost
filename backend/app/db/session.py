from sqlalchemy import Engine, create_engine, text
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import Settings

SCHEMA_REVISION = "20261206_01"


def build_engine(settings: Settings, *, migrate: bool = False) -> Engine | None:
    url = settings.migration_database_url if migrate and settings.migration_database_url else settings.database_url
    if url is None:
        return None
    return create_engine(
        url.get_secret_value(),
        pool_pre_ping=True,
        pool_size=5,
        max_overflow=5,
        pool_timeout=3,
        hide_parameters=True,
        connect_args={"connect_timeout": 3, "options": "-c statement_timeout=5000"},
    )


def database_ready(engine: Engine | None) -> bool:
    if engine is None:
        return False
    try:
        with engine.connect() as conn:
            return conn.execute(text("SELECT version_num FROM alembic_version")).scalars().all() == [SCHEMA_REVISION]
    except SQLAlchemyError:
        return False
