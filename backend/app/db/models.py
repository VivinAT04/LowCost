from datetime import date, datetime, time
from uuid import UUID, uuid4

from sqlalchemy import (
    ARRAY, BigInteger, Boolean, CheckConstraint, Date, DateTime, ForeignKey,
    Index, Integer, MetaData, String, Text, Time, UniqueConstraint, Uuid, func,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from sqlalchemy.types import UserDefinedType


class GeographyPoint(UserDefinedType):
    cache_ok = True

    def __init__(self, geometry_type: str = "Point", srid: int | str = 4326):
        self.geometry_type = geometry_type
        self.srid = int(srid)

    def get_col_spec(self, **kw):
        return f"geography({self.geometry_type},{self.srid})"


class Base(DeclarativeBase):
    metadata = MetaData(naming_convention={
        "ix": "ix_%(table_name)s_%(column_0_name)s",
        "uq": "uq_%(table_name)s_%(column_0_name)s",
        "ck": "ck_%(table_name)s_%(constraint_name)s",
        "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
        "pk": "pk_%(table_name)s",
    })


class Record:
    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)


class Provenance:
    source_id: Mapped[UUID] = mapped_column(ForeignKey("data_sources.id"), index=True)
    source_record_id: Mapped[str | None] = mapped_column(String(200))
    source_url: Mapped[str | None] = mapped_column(String(2048))
    observed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class DataSource(Record, Base):
    __tablename__ = "data_sources"
    name: Mapped[str] = mapped_column(String(160), unique=True)
    official_url: Mapped[str] = mapped_column(String(2048))
    licence_ref: Mapped[str] = mapped_column(String(512))
    coverage: Mapped[list[str]] = mapped_column(ARRAY(String(120)), default=list, server_default="{}")
    freshness_policy: Mapped[str] = mapped_column(Text)
    enabled: Mapped[bool] = mapped_column(Boolean, server_default="false")


class Retailer(Record, Provenance, Base):
    __tablename__ = "retailers"
    __table_args__ = (UniqueConstraint("source_id", "source_record_id"),)
    name: Mapped[str] = mapped_column(String(160))
    approved_domains: Mapped[list[str]] = mapped_column(ARRAY(String(253)), server_default="{}")


class Product(Record, Base):
    __tablename__ = "products"
    __table_args__ = (CheckConstraint(
        "gtin IS NULL OR gtin ~ '^([0-9]{8}|[0-9]{12,14})$'", name="gtin_format",
    ),)
    canonical_name: Mapped[str] = mapped_column(String(240), index=True)
    brand: Mapped[str | None] = mapped_column(String(120))
    model: Mapped[str | None] = mapped_column(String(120))
    gtin: Mapped[str | None] = mapped_column(String(14), index=True)
    variant: Mapped[str | None] = mapped_column(String(160))
    condition: Mapped[str] = mapped_column(String(40))


class Offer(Record, Provenance, Base):
    __tablename__ = "offers"
    __table_args__ = (
        UniqueConstraint("source_id", "source_record_id"),
        CheckConstraint("currency = 'GBP'", name="currency_gbp"),
        CheckConstraint("item_price_pence >= 0 AND (delivery_pence IS NULL OR delivery_pence >= 0)", name="nonnegative"),
        CheckConstraint(
            "total_pence IS NULL OR (delivery_pence IS NOT NULL AND total_pence >= item_price_pence + delivery_pence)",
            name="consistent_total",
        ),
        Index("ix_offers_product_total", "product_id", "total_pence"),
    )
    product_id: Mapped[UUID] = mapped_column(ForeignKey("products.id"))
    retailer_id: Mapped[UUID] = mapped_column(ForeignKey("retailers.id"), index=True)
    item_price_pence: Mapped[int] = mapped_column(Integer)
    delivery_pence: Mapped[int | None] = mapped_column(Integer)
    total_pence: Mapped[int | None] = mapped_column(BigInteger)
    currency: Mapped[str] = mapped_column(String(3), server_default="GBP")
    offer_url: Mapped[str] = mapped_column(String(2048))
    affiliate: Mapped[bool] = mapped_column(Boolean, server_default="false")
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), index=True)


class ParkingLocation(Record, Provenance, Base):
    __tablename__ = "parking_locations"
    __table_args__ = (
        UniqueConstraint("source_id", "source_record_id"),
        CheckConstraint("restrictions_status IN ('known', 'partial', 'unknown')", name="restrictions_status"),
        CheckConstraint("NOT ST_IsEmpty(position::geometry)", name="position_present"),
        Index("ix_parking_locations_position", "position", postgresql_using="gist"),
    )
    name: Mapped[str] = mapped_column(String(180))
    address: Mapped[str] = mapped_column(String(280))
    position: Mapped[str] = mapped_column(GeographyPoint())
    timezone: Mapped[str] = mapped_column(String(64), server_default="Europe/London")
    access_type: Mapped[str] = mapped_column(String(40))
    restrictions_status: Mapped[str] = mapped_column(String(16), server_default="unknown")


class ParkingRule(Record, Provenance, Base):
    __tablename__ = "parking_rules"
    __table_args__ = (
        UniqueConstraint("source_id", "source_record_id"),
        CheckConstraint("valid_until IS NULL OR valid_until >= valid_from", name="validity"),
        CheckConstraint("max_stay_minutes BETWEEN 1 AND 1440", name="max_stay"),
        CheckConstraint("days <@ ARRAY[1,2,3,4,5,6,7] AND cardinality(days) > 0", name="weekdays"),
        CheckConstraint("(start_time IS NULL) = (end_time IS NULL)", name="time_pair"),
    )
    location_id: Mapped[UUID] = mapped_column(ForeignKey("parking_locations.id"), index=True)
    valid_from: Mapped[date] = mapped_column(Date)
    valid_until: Mapped[date | None] = mapped_column(Date)
    days: Mapped[list[int]] = mapped_column(ARRAY(Integer))
    start_time: Mapped[time | None] = mapped_column(Time)
    end_time: Mapped[time | None] = mapped_column(Time)
    max_stay_minutes: Mapped[int | None] = mapped_column(Integer)
    access_restrictions: Mapped[str | None] = mapped_column(Text)
    charge_schedule: Mapped[dict | None] = mapped_column(JSONB)


class Alternative(Record, Provenance, Base):
    __tablename__ = "alternatives"
    __table_args__ = (
        UniqueConstraint("source_id", "source_record_id"),
        CheckConstraint("pricing_type IN ('free', 'free_tier', 'trial', 'freemium')", name="pricing_type"),
        CheckConstraint("status IN ('staged', 'published', 'retired')", name="status"),
        Index("ix_alternatives_status_category", "status", "category"),
    )
    name: Mapped[str] = mapped_column(String(180))
    category: Mapped[str] = mapped_column(String(100))
    description: Mapped[str] = mapped_column(Text)
    pricing_type: Mapped[str] = mapped_column(String(16))
    limitations: Mapped[str] = mapped_column(Text)
    supported_platforms: Mapped[list[str]] = mapped_column(ARRAY(String(60)), server_default="{}")
    official_url: Mapped[str] = mapped_column(String(2048))
    status: Mapped[str] = mapped_column(String(16), server_default="staged")


class AlternativeMapping(Record, Base):
    __tablename__ = "alternative_mappings"
    __table_args__ = (
        UniqueConstraint("alternative_id", "paid_product_or_category"),
        CheckConstraint("reviewer_status IN ('pending', 'approved', 'rejected')", name="reviewer_status"),
    )
    alternative_id: Mapped[UUID] = mapped_column(ForeignKey("alternatives.id"))
    paid_product_or_category: Mapped[str] = mapped_column(String(160), index=True)
    rationale: Mapped[str] = mapped_column(Text)
    reviewer_status: Mapped[str] = mapped_column(String(16), server_default="pending")


class Report(Record, Base):
    __tablename__ = "reports"
    __table_args__ = (
        CheckConstraint("module IN ('before-pay', 'park-free', 'free-instead')", name="module"),
        CheckConstraint("category IN ('incorrect_information', 'outdated_information', 'broken_link')", name="category"),
        CheckConstraint("moderation_status IN ('pending', 'closed', 'rejected')", name="moderation_status"),
        CheckConstraint("expiry_at > submitted_at", name="expiry"),
        Index("ix_reports_status_submitted", "moderation_status", "submitted_at"),
    )
    module: Mapped[str] = mapped_column(String(20))
    target_id: Mapped[UUID | None] = mapped_column(Uuid)
    category: Mapped[str] = mapped_column(String(32))
    submitted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    moderation_status: Mapped[str] = mapped_column(String(16), server_default="pending")
    expiry_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)


class ImportRun(Record, Base):
    __tablename__ = "import_runs"
    __table_args__ = (
        CheckConstraint("record_count >= 0", name="nonnegative_count"),
        CheckConstraint("status IN ('running', 'succeeded', 'failed')", name="status"),
        CheckConstraint("finished_at IS NULL OR finished_at >= started_at", name="time_order"),
        Index("ix_import_runs_source_started", "source_id", "started_at"),
    )
    source_id: Mapped[UUID] = mapped_column(ForeignKey("data_sources.id"))
    status: Mapped[str] = mapped_column(String(16))
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    finished_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    record_count: Mapped[int] = mapped_column(Integer, server_default="0")
    error_code: Mapped[str | None] = mapped_column(String(60))
