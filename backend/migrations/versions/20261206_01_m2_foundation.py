"""M2 foundation

Revision ID: 20261206_01
Revises:
Create Date: 2026-12-06 14:09:52.530341

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '20261206_01'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


class GeographyPoint(sa.types.UserDefinedType):
    cache_ok = True

    def get_col_spec(self, **kw):
        return "geography(Point,4326)"


def upgrade() -> None:
    """Upgrade schema."""
    op.execute("CREATE EXTENSION IF NOT EXISTS postgis")
    op.create_table('data_sources',
    sa.Column('name', sa.String(length=160), nullable=False),
    sa.Column('official_url', sa.String(length=2048), nullable=False),
    sa.Column('licence_ref', sa.String(length=512), nullable=False),
    sa.Column('coverage', sa.ARRAY(sa.String(length=120)), server_default='{}', nullable=False),
    sa.Column('freshness_policy', sa.Text(), nullable=False),
    sa.Column('enabled', sa.Boolean(), server_default='false', nullable=False),
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_data_sources')),
    sa.UniqueConstraint('name', name=op.f('uq_data_sources_name'))
    )
    op.create_table('products',
    sa.Column('canonical_name', sa.String(length=240), nullable=False),
    sa.Column('brand', sa.String(length=120), nullable=True),
    sa.Column('model', sa.String(length=120), nullable=True),
    sa.Column('gtin', sa.String(length=14), nullable=True),
    sa.Column('variant', sa.String(length=160), nullable=True),
    sa.Column('condition', sa.String(length=40), nullable=False),
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.CheckConstraint("gtin IS NULL OR gtin ~ '^([0-9]{8}|[0-9]{12,14})$'", name=op.f('ck_products_gtin_format')),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_products'))
    )
    op.create_index(op.f('ix_products_canonical_name'), 'products', ['canonical_name'], unique=False)
    op.create_index(op.f('ix_products_gtin'), 'products', ['gtin'], unique=False)
    op.create_table('reports',
    sa.Column('module', sa.String(length=20), nullable=False),
    sa.Column('target_id', sa.Uuid(), nullable=True),
    sa.Column('category', sa.String(length=32), nullable=False),
    sa.Column('submitted_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('moderation_status', sa.String(length=16), server_default='pending', nullable=False),
    sa.Column('expiry_at', sa.DateTime(timezone=True), nullable=False),
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.CheckConstraint("category IN ('incorrect_information', 'outdated_information', 'broken_link')", name=op.f('ck_reports_category')),
    sa.CheckConstraint("moderation_status IN ('pending', 'closed', 'rejected')", name=op.f('ck_reports_moderation_status')),
    sa.CheckConstraint("module IN ('before-pay', 'park-free', 'free-instead')", name=op.f('ck_reports_module')),
    sa.CheckConstraint('expiry_at > submitted_at', name=op.f('ck_reports_expiry')),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_reports'))
    )
    op.create_index(op.f('ix_reports_expiry_at'), 'reports', ['expiry_at'], unique=False)
    op.create_index('ix_reports_status_submitted', 'reports', ['moderation_status', 'submitted_at'], unique=False)
    op.create_table('alternatives',
    sa.Column('name', sa.String(length=180), nullable=False),
    sa.Column('category', sa.String(length=100), nullable=False),
    sa.Column('description', sa.Text(), nullable=False),
    sa.Column('pricing_type', sa.String(length=16), nullable=False),
    sa.Column('limitations', sa.Text(), nullable=False),
    sa.Column('supported_platforms', sa.ARRAY(sa.String(length=60)), server_default='{}', nullable=False),
    sa.Column('official_url', sa.String(length=2048), nullable=False),
    sa.Column('status', sa.String(length=16), server_default='staged', nullable=False),
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('source_id', sa.Uuid(), nullable=False),
    sa.Column('source_record_id', sa.String(length=200), nullable=True),
    sa.Column('source_url', sa.String(length=2048), nullable=True),
    sa.Column('observed_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('verified_at', sa.DateTime(timezone=True), nullable=True),
    sa.CheckConstraint("pricing_type IN ('free', 'free_tier', 'trial', 'freemium')", name=op.f('ck_alternatives_pricing_type')),
    sa.CheckConstraint("status IN ('staged', 'published', 'retired')", name=op.f('ck_alternatives_status')),
    sa.ForeignKeyConstraint(['source_id'], ['data_sources.id'], name=op.f('fk_alternatives_source_id_data_sources')),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_alternatives')),
    sa.UniqueConstraint('source_id', 'source_record_id', name=op.f('uq_alternatives_source_id'))
    )
    op.create_index(op.f('ix_alternatives_source_id'), 'alternatives', ['source_id'], unique=False)
    op.create_index('ix_alternatives_status_category', 'alternatives', ['status', 'category'], unique=False)
    op.create_table('import_runs',
    sa.Column('source_id', sa.Uuid(), nullable=False),
    sa.Column('status', sa.String(length=16), nullable=False),
    sa.Column('started_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('finished_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('record_count', sa.Integer(), server_default='0', nullable=False),
    sa.Column('error_code', sa.String(length=60), nullable=True),
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.CheckConstraint("status IN ('running', 'succeeded', 'failed')", name=op.f('ck_import_runs_status')),
    sa.CheckConstraint('finished_at IS NULL OR finished_at >= started_at', name=op.f('ck_import_runs_time_order')),
    sa.CheckConstraint('record_count >= 0', name=op.f('ck_import_runs_nonnegative_count')),
    sa.ForeignKeyConstraint(['source_id'], ['data_sources.id'], name=op.f('fk_import_runs_source_id_data_sources')),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_import_runs'))
    )
    op.create_index('ix_import_runs_source_started', 'import_runs', ['source_id', 'started_at'], unique=False)
    op.create_table('parking_locations',
    sa.Column('name', sa.String(length=180), nullable=False),
    sa.Column('address', sa.String(length=280), nullable=False),
    sa.Column('position', GeographyPoint(), nullable=False),
    sa.Column('timezone', sa.String(length=64), server_default='Europe/London', nullable=False),
    sa.Column('access_type', sa.String(length=40), nullable=False),
    sa.Column('restrictions_status', sa.String(length=16), server_default='unknown', nullable=False),
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('source_id', sa.Uuid(), nullable=False),
    sa.Column('source_record_id', sa.String(length=200), nullable=True),
    sa.Column('source_url', sa.String(length=2048), nullable=True),
    sa.Column('observed_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('verified_at', sa.DateTime(timezone=True), nullable=True),
    sa.CheckConstraint("restrictions_status IN ('known', 'partial', 'unknown')", name=op.f('ck_parking_locations_restrictions_status')),
    sa.CheckConstraint('NOT ST_IsEmpty(position::geometry)', name=op.f('ck_parking_locations_position_present')),
    sa.ForeignKeyConstraint(['source_id'], ['data_sources.id'], name=op.f('fk_parking_locations_source_id_data_sources')),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_parking_locations')),
    sa.UniqueConstraint('source_id', 'source_record_id', name=op.f('uq_parking_locations_source_id'))
    )
    op.create_index('ix_parking_locations_position', 'parking_locations', ['position'], unique=False, postgresql_using='gist')
    op.create_index(op.f('ix_parking_locations_source_id'), 'parking_locations', ['source_id'], unique=False)
    op.create_table('retailers',
    sa.Column('name', sa.String(length=160), nullable=False),
    sa.Column('approved_domains', sa.ARRAY(sa.String(length=253)), server_default='{}', nullable=False),
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('source_id', sa.Uuid(), nullable=False),
    sa.Column('source_record_id', sa.String(length=200), nullable=True),
    sa.Column('source_url', sa.String(length=2048), nullable=True),
    sa.Column('observed_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('verified_at', sa.DateTime(timezone=True), nullable=True),
    sa.ForeignKeyConstraint(['source_id'], ['data_sources.id'], name=op.f('fk_retailers_source_id_data_sources')),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_retailers')),
    sa.UniqueConstraint('source_id', 'source_record_id', name=op.f('uq_retailers_source_id'))
    )
    op.create_index(op.f('ix_retailers_source_id'), 'retailers', ['source_id'], unique=False)
    op.create_table('alternative_mappings',
    sa.Column('alternative_id', sa.Uuid(), nullable=False),
    sa.Column('paid_product_or_category', sa.String(length=160), nullable=False),
    sa.Column('rationale', sa.Text(), nullable=False),
    sa.Column('reviewer_status', sa.String(length=16), server_default='pending', nullable=False),
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.CheckConstraint("reviewer_status IN ('pending', 'approved', 'rejected')", name=op.f('ck_alternative_mappings_reviewer_status')),
    sa.ForeignKeyConstraint(['alternative_id'], ['alternatives.id'], name=op.f('fk_alternative_mappings_alternative_id_alternatives')),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_alternative_mappings')),
    sa.UniqueConstraint('alternative_id', 'paid_product_or_category', name=op.f('uq_alternative_mappings_alternative_id'))
    )
    op.create_index(op.f('ix_alternative_mappings_paid_product_or_category'), 'alternative_mappings', ['paid_product_or_category'], unique=False)
    op.create_table('offers',
    sa.Column('product_id', sa.Uuid(), nullable=False),
    sa.Column('retailer_id', sa.Uuid(), nullable=False),
    sa.Column('item_price_pence', sa.Integer(), nullable=False),
    sa.Column('delivery_pence', sa.Integer(), nullable=True),
    sa.Column('total_pence', sa.BigInteger(), nullable=True),
    sa.Column('currency', sa.String(length=3), server_default='GBP', nullable=False),
    sa.Column('offer_url', sa.String(length=2048), nullable=False),
    sa.Column('affiliate', sa.Boolean(), server_default='false', nullable=False),
    sa.Column('expires_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('source_id', sa.Uuid(), nullable=False),
    sa.Column('source_record_id', sa.String(length=200), nullable=True),
    sa.Column('source_url', sa.String(length=2048), nullable=True),
    sa.Column('observed_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('verified_at', sa.DateTime(timezone=True), nullable=True),
    sa.CheckConstraint("currency = 'GBP'", name=op.f('ck_offers_currency_gbp')),
    sa.CheckConstraint('item_price_pence >= 0 AND (delivery_pence IS NULL OR delivery_pence >= 0)', name=op.f('ck_offers_nonnegative')),
    sa.CheckConstraint('total_pence IS NULL OR (delivery_pence IS NOT NULL AND total_pence >= item_price_pence + delivery_pence)', name=op.f('ck_offers_consistent_total')),
    sa.ForeignKeyConstraint(['product_id'], ['products.id'], name=op.f('fk_offers_product_id_products')),
    sa.ForeignKeyConstraint(['retailer_id'], ['retailers.id'], name=op.f('fk_offers_retailer_id_retailers')),
    sa.ForeignKeyConstraint(['source_id'], ['data_sources.id'], name=op.f('fk_offers_source_id_data_sources')),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_offers')),
    sa.UniqueConstraint('source_id', 'source_record_id', name=op.f('uq_offers_source_id'))
    )
    op.create_index(op.f('ix_offers_expires_at'), 'offers', ['expires_at'], unique=False)
    op.create_index('ix_offers_product_total', 'offers', ['product_id', 'total_pence'], unique=False)
    op.create_index(op.f('ix_offers_retailer_id'), 'offers', ['retailer_id'], unique=False)
    op.create_index(op.f('ix_offers_source_id'), 'offers', ['source_id'], unique=False)
    op.create_table('parking_rules',
    sa.Column('location_id', sa.Uuid(), nullable=False),
    sa.Column('valid_from', sa.Date(), nullable=False),
    sa.Column('valid_until', sa.Date(), nullable=True),
    sa.Column('days', sa.ARRAY(sa.Integer()), nullable=False),
    sa.Column('start_time', sa.Time(), nullable=True),
    sa.Column('end_time', sa.Time(), nullable=True),
    sa.Column('max_stay_minutes', sa.Integer(), nullable=True),
    sa.Column('access_restrictions', sa.Text(), nullable=True),
    sa.Column('charge_schedule', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('source_id', sa.Uuid(), nullable=False),
    sa.Column('source_record_id', sa.String(length=200), nullable=True),
    sa.Column('source_url', sa.String(length=2048), nullable=True),
    sa.Column('observed_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('verified_at', sa.DateTime(timezone=True), nullable=True),
    sa.CheckConstraint('(start_time IS NULL) = (end_time IS NULL)', name=op.f('ck_parking_rules_time_pair')),
    sa.CheckConstraint('days <@ ARRAY[1,2,3,4,5,6,7] AND cardinality(days) > 0', name=op.f('ck_parking_rules_weekdays')),
    sa.CheckConstraint('max_stay_minutes BETWEEN 1 AND 1440', name=op.f('ck_parking_rules_max_stay')),
    sa.CheckConstraint('valid_until IS NULL OR valid_until >= valid_from', name=op.f('ck_parking_rules_validity')),
    sa.ForeignKeyConstraint(['location_id'], ['parking_locations.id'], name=op.f('fk_parking_rules_location_id_parking_locations')),
    sa.ForeignKeyConstraint(['source_id'], ['data_sources.id'], name=op.f('fk_parking_rules_source_id_data_sources')),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_parking_rules')),
    sa.UniqueConstraint('source_id', 'source_record_id', name=op.f('uq_parking_rules_source_id'))
    )
    op.create_index(op.f('ix_parking_rules_location_id'), 'parking_rules', ['location_id'], unique=False)
    op.create_index(op.f('ix_parking_rules_source_id'), 'parking_rules', ['source_id'], unique=False)


def downgrade() -> None:
    """Remove only tables owned by this revision."""
    op.drop_index(op.f('ix_parking_rules_source_id'), table_name='parking_rules')
    op.drop_index(op.f('ix_parking_rules_location_id'), table_name='parking_rules')
    op.drop_table('parking_rules')
    op.drop_index(op.f('ix_offers_source_id'), table_name='offers')
    op.drop_index(op.f('ix_offers_retailer_id'), table_name='offers')
    op.drop_index('ix_offers_product_total', table_name='offers')
    op.drop_index(op.f('ix_offers_expires_at'), table_name='offers')
    op.drop_table('offers')
    op.drop_index(op.f('ix_alternative_mappings_paid_product_or_category'), table_name='alternative_mappings')
    op.drop_table('alternative_mappings')
    op.drop_index(op.f('ix_retailers_source_id'), table_name='retailers')
    op.drop_table('retailers')
    op.drop_index(op.f('ix_parking_locations_source_id'), table_name='parking_locations')
    op.drop_index('ix_parking_locations_position', table_name='parking_locations', postgresql_using='gist')
    op.drop_table('parking_locations')
    op.drop_index('ix_import_runs_source_started', table_name='import_runs')
    op.drop_table('import_runs')
    op.drop_index('ix_alternatives_status_category', table_name='alternatives')
    op.drop_index(op.f('ix_alternatives_source_id'), table_name='alternatives')
    op.drop_table('alternatives')
    op.drop_index('ix_reports_status_submitted', table_name='reports')
    op.drop_index(op.f('ix_reports_expiry_at'), table_name='reports')
    op.drop_table('reports')
    op.drop_index(op.f('ix_products_gtin'), table_name='products')
    op.drop_index(op.f('ix_products_canonical_name'), table_name='products')
    op.drop_table('products')
    op.drop_table('data_sources')
