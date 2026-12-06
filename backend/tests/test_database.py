import os
from pathlib import Path
from uuid import uuid4

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import inspect, text
from sqlalchemy.engine import make_url
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import Settings
from app.db.models import Base, DataSource, Offer, Product, Report, Retailer
from app.db.session import SCHEMA_REVISION, build_engine
from app.main import create_app


@pytest.fixture(scope="module")
def migrated_database():
    dsn = os.environ.get("LOWCOST_TEST_DATABASE_URL")
    if not dsn:
        pytest.skip("Set LOWCOST_TEST_DATABASE_URL to a dedicated empty local database.")
    url = make_url(dsn)
    if url.host not in {"127.0.0.1", "localhost", "::1"} or not (url.database or "").startswith("lowcost_test_"):
        pytest.fail("Migration tests require a dedicated loopback database named lowcost_test_*.")
    settings = Settings(_env_file=None, database_url=dsn, reports_enabled=True)
    engine = build_engine(settings)
    config = Config(str(Path(__file__).resolve().parents[1] / "alembic.ini"))
    with engine.connect() as conn:
        existing = set(inspect(conn).get_table_names(schema="public"))
        assert existing <= {"spatial_ref_sys", "alembic_version"}, "Start with an empty LowCost test database."
        if "alembic_version" in existing:
            assert not conn.execute(text("SELECT version_num FROM alembic_version")).all()

    with pytest.MonkeyPatch.context() as patch:
        patch.setenv("LOWCOST_DATABASE_URL", dsn)
        patch.setenv("LOWCOST_MIGRATION_DATABASE_URL", dsn)
        command.upgrade(config, "head")
        try:
            yield settings, engine
        finally:
            command.downgrade(config, "base")
            with engine.connect() as conn:
                assert not (set(inspect(conn).get_table_names(schema="public")) & set(Base.metadata.tables))
                assert conn.execute(text("SELECT postgis_lib_version()")).scalar()
            engine.dispose()


def test_migration_geometry_and_indexes(migrated_database):
    _, engine = migrated_database
    with engine.connect() as conn:
        assert conn.execute(text("SELECT version_num FROM alembic_version")).scalar_one() == SCHEMA_REVISION
        assert set(Base.metadata.tables) <= set(inspect(conn).get_table_names(schema="public"))
        assert "ix_parking_locations_position" in {item["name"] for item in inspect(conn).get_indexes("parking_locations")}
        assert conn.execute(text(
            "SELECT ST_DWithin(ST_SetSRID(ST_MakePoint(-2.1,57.15),4326)::geography,"
            "ST_SetSRID(ST_MakePoint(-2.101,57.15),4326)::geography,100)"
        )).scalar_one()


def test_reports_store_only_structured_fields(migrated_database):
    settings, engine = migrated_database
    with TestClient(create_app(settings)) as client:
        assert client.get("/readyz").status_code == 200
        response = client.post("/api/v1/reports", json={
            "module": "park-free", "reason": "outdated_information", "details": "discard this text",
        })
    assert response.status_code == 201
    assert response.json()["status"] == "pending"
    with Session(engine) as session:
        report = session.query(Report).one()
        assert str(report.id) == response.json()["receipt_id"]
        assert report.category == "outdated_information" and report.expiry_at > report.submitted_at
        assert "details" not in Report.__table__.columns


def test_database_enforces_offer_money_and_foreign_keys(migrated_database):
    _, engine = migrated_database
    with Session(engine) as session:
        source = DataSource(name="Synthetic source", official_url="https://example.test",
                            licence_ref="Test only", freshness_policy="Synthetic")
        product = Product(canonical_name="Synthetic product", condition="new")
        session.add_all([source, product])
        session.flush()
        retailer = Retailer(name="Synthetic retailer", source_id=source.id)
        session.add(retailer)
        session.flush()
        values = {"product_id": product.id, "retailer_id": retailer.id,
                  "source_id": source.id, "offer_url": "https://example.test/offer"}
        for invalid in [
            {"item_price_pence": -1},
            {"item_price_pence": 200, "delivery_pence": 50, "total_pence": 249},
            {"item_price_pence": 200, "delivery_pence": None, "total_pence": 200},
            {"item_price_pence": 200, "currency": "USD"},
            {"item_price_pence": 200, "retailer_id": uuid4()},
        ]:
            with pytest.raises(IntegrityError), session.begin_nested():
                session.add(Offer(**{**values, **invalid}))
                session.flush()
        offer = Offer(**values, item_price_pence=200, delivery_pence=50, total_pence=250)
        session.add(offer)
        session.flush()
        assert offer.total_pence == 250
