"""Provision the least-privilege runtime role in the dedicated local Compose database."""

import psycopg
from psycopg import sql
from sqlalchemy.engine import make_url

from app.core.config import Settings


def main() -> None:
    settings = Settings()
    if settings.migration_database_url is None or settings.database_url is None:
        raise SystemExit("Set both local database URLs before provisioning the runtime role.")

    admin = make_url(settings.migration_database_url.get_secret_value())
    runtime = make_url(settings.database_url.get_secret_value())
    if (
        (admin.host, admin.port, admin.database) != ("127.0.0.1", 55432, "lowcost_dev")
        or (runtime.host, runtime.port, runtime.database) != ("127.0.0.1", 55432, "lowcost_dev")
        or admin.username != "lowcost"
        or runtime.username != "lowcost_app"
        or not admin.password
        or not runtime.password
        or admin.password == runtime.password
    ):
        raise SystemExit("Provisioning is limited to the dedicated local LowCost Compose database and roles.")

    try:
        with psycopg.connect(
            host=admin.host, port=admin.port, dbname=admin.database, user=admin.username,
            password=admin.password, connect_timeout=3,
        ) as connection:
            exists = connection.execute("SELECT 1 FROM pg_roles WHERE rolname = %s", ("lowcost_app",)).fetchone()
            action = sql.SQL("ALTER ROLE" if exists else "CREATE ROLE")
            connection.execute(sql.SQL(
                "{} lowcost_app LOGIN NOSUPERUSER NOCREATEROLE NOCREATEDB NOREPLICATION NOBYPASSRLS PASSWORD {}"
            ).format(action, sql.Literal(runtime.password)))
            connection.execute("GRANT CONNECT ON DATABASE lowcost_dev TO lowcost_app")
            connection.execute("GRANT USAGE ON SCHEMA public TO lowcost_app")
            connection.execute("GRANT SELECT ON TABLE alembic_version TO lowcost_app")
            connection.execute("GRANT INSERT, SELECT (submitted_at, moderation_status) ON TABLE reports TO lowcost_app")
    except psycopg.Error:
        raise SystemExit("Could not provision the LowCost runtime role. Check that the database is migrated.") from None
    print("LowCost runtime role configured.")


if __name__ == "__main__":
    main()
