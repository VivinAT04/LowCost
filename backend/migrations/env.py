from logging.config import fileConfig

from alembic import context

from app.core.config import Settings
from app.db.models import Base, GeographyPoint
from app.db.session import build_engine

config = context.config
if config.config_file_name:
    fileConfig(config.config_file_name)


def include_name(name, type_, parent_names):
    # Never offer to remove extension-owned or unrelated tables from an existing database.
    return type_ != "table" or name in Base.metadata.tables


if context.is_offline_mode():
    context.configure(dialect_name="postgresql", target_metadata=Base.metadata, literal_binds=True)
    with context.begin_transaction():
        context.run_migrations()
else:
    engine = build_engine(Settings(), migrate=True)
    if engine is None:
        raise RuntimeError("Set LOWCOST_DATABASE_URL before running migrations.")
    try:
        with engine.connect() as connection:
            connection.dialect.ischema_names = {**connection.dialect.ischema_names, "geography": GeographyPoint}
            context.configure(connection=connection, target_metadata=Base.metadata, include_name=include_name)
            with context.begin_transaction():
                context.run_migrations()
    finally:
        engine.dispose()
