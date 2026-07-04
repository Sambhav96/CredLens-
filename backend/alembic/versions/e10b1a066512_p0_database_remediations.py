"""p0_database_remediations

Revision ID: e10b1a066512
Revises: d00ae3a06651
Create Date: 2026-07-02 10:55:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql
import pgvector
from pgvector.sqlalchemy import Vector

# revision identifiers, used by Alembic.
revision = 'e10b1a066512'
down_revision = 'd00ae3a06651'
branch_labels = None
depends_on = None

def upgrade() -> None:
    # 1. Update document_chunks.embedding type and add index
    op.execute('CREATE EXTENSION IF NOT EXISTS vector')
    
    op.alter_column('document_chunks', 'embedding',
               existing_type=postgresql.JSON(astext_type=sa.Text()),
               type_=Vector(dim=1536),
               existing_nullable=True,
               postgresql_using='embedding::text::vector')
               
    op.execute('CREATE INDEX ix_document_chunks_embedding ON document_chunks USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100)')
    
    # 2. Update foreign keys to RESTRICT
    # applicant_profiles
    op.drop_constraint('fk_applicant_profiles_user_id_users', 'applicant_profiles', type_='foreignkey')
    op.create_foreign_key('fk_applicant_profiles_user_id_users', 'applicant_profiles', 'users', ['user_id'], ['id'], ondelete='RESTRICT')

    # feature_snapshots
    op.drop_constraint('fk_feature_snapshots_applicant_id_applicant_profiles', 'feature_snapshots', type_='foreignkey')
    op.create_foreign_key('fk_feature_snapshots_applicant_id_applicant_profiles', 'feature_snapshots', 'applicant_profiles', ['applicant_id'], ['id'], ondelete='RESTRICT')

    # notifications
    op.drop_constraint('fk_notifications_user_id_users', 'notifications', type_='foreignkey')
    op.create_foreign_key('fk_notifications_user_id_users', 'notifications', 'users', ['user_id'], ['id'], ondelete='RESTRICT')


def downgrade() -> None:
    # 1. Revert foreign keys to CASCADE
    op.drop_constraint('fk_notifications_user_id_users', 'notifications', type_='foreignkey')
    op.create_foreign_key('fk_notifications_user_id_users', 'notifications', 'users', ['user_id'], ['id'], ondelete='CASCADE')

    op.drop_constraint('fk_feature_snapshots_applicant_id_applicant_profiles', 'feature_snapshots', type_='foreignkey')
    op.create_foreign_key('fk_feature_snapshots_applicant_id_applicant_profiles', 'feature_snapshots', 'applicant_profiles', ['applicant_id'], ['id'], ondelete='CASCADE')

    op.drop_constraint('fk_applicant_profiles_user_id_users', 'applicant_profiles', type_='foreignkey')
    op.create_foreign_key('fk_applicant_profiles_user_id_users', 'applicant_profiles', 'users', ['user_id'], ['id'], ondelete='CASCADE')

    # 2. Revert document_chunks.embedding back to JSON
    op.drop_index('ix_document_chunks_embedding', table_name='document_chunks')
    
    op.alter_column('document_chunks', 'embedding',
               existing_type=Vector(dim=1536),
               type_=postgresql.JSON(astext_type=sa.Text()),
               existing_nullable=True,
               postgresql_using='embedding::text::json')
