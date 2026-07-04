"""p2_database_scalability

Revision ID: e20b1a066513
Revises: e10b1a066512
Create Date: 2026-07-02 11:10:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = 'e20b1a066513'
down_revision = 'e10b1a066512'
branch_labels = None
depends_on = None

def upgrade() -> None:
    # 1. Add organization_id columns
    op.add_column('financial_records', sa.Column('organization_id', sa.UUID(), nullable=True))
    op.add_column('document_chunks', sa.Column('organization_id', sa.UUID(), nullable=True))
    op.add_column('score_results', sa.Column('organization_id', sa.UUID(), nullable=True))
    op.add_column('officer_actions', sa.Column('organization_id', sa.UUID(), nullable=True))
    
    # 2. Add Foreign Keys for organization_id
    op.create_foreign_key('fk_financial_records_org', 'financial_records', 'organizations', ['organization_id'], ['id'], ondelete='RESTRICT')
    op.create_foreign_key('fk_document_chunks_org', 'document_chunks', 'organizations', ['organization_id'], ['id'], ondelete='RESTRICT')
    op.create_foreign_key('fk_score_results_org', 'score_results', 'organizations', ['organization_id'], ['id'], ondelete='RESTRICT')
    op.create_foreign_key('fk_officer_actions_org', 'officer_actions', 'organizations', ['organization_id'], ['id'], ondelete='RESTRICT')
    
    # 3. Backfill data using applicant_profiles
    op.execute('''
        UPDATE financial_records fr
        SET organization_id = ap.organization_id
        FROM applicant_profiles ap
        WHERE fr.applicant_id = ap.id
    ''')
    
    op.execute('''
        UPDATE document_chunks dc
        SET organization_id = fr.organization_id
        FROM financial_records fr
        WHERE dc.document_id = fr.id
    ''')
    
    op.execute('''
        UPDATE score_results sr
        SET organization_id = ap.organization_id
        FROM applicant_profiles ap
        WHERE sr.applicant_id = ap.id
    ''')
    
    op.execute('''
        UPDATE officer_actions oa
        SET organization_id = ap.organization_id
        FROM applicant_profiles ap
        WHERE oa.applicant_id = ap.id
    ''')
    
    # 4. Create Indexes
    op.create_index(op.f('ix_financial_records_status'), 'financial_records', ['status'], unique=False)
    op.create_index(op.f('ix_audit_logs_entity_id'), 'audit_logs', ['entity_id'], unique=False)
    op.create_index(op.f('ix_applicant_profiles_kyc_status'), 'applicant_profiles', ['kyc_status'], unique=False)
    op.create_index(op.f('ix_notifications_read_at'), 'notifications', ['read_at'], unique=False)
    op.create_index(op.f('ix_notifications_seen_at'), 'notifications', ['seen_at'], unique=False)
    op.create_index(op.f('ix_analytics_snapshots_generated_at'), 'analytics_snapshots', ['generated_at'], unique=False)
    
    # Composite indexes
    op.create_index('ix_chat_sessions_org_applicant', 'chat_sessions', ['organization_id', 'applicant_id'], unique=False)
    op.create_index('ix_officer_actions_org_applicant', 'officer_actions', ['organization_id', 'applicant_id'], unique=False)
    op.create_index('ix_officer_actions_officer_decision', 'officer_actions', ['officer_id', 'decision'], unique=False)


def downgrade() -> None:
    op.drop_index('ix_officer_actions_officer_decision', table_name='officer_actions')
    op.drop_index('ix_officer_actions_org_applicant', table_name='officer_actions')
    op.drop_index('ix_chat_sessions_org_applicant', table_name='chat_sessions')
    
    op.drop_index(op.f('ix_analytics_snapshots_generated_at'), table_name='analytics_snapshots')
    op.drop_index(op.f('ix_notifications_seen_at'), table_name='notifications')
    op.drop_index(op.f('ix_notifications_read_at'), table_name='notifications')
    op.drop_index(op.f('ix_applicant_profiles_kyc_status'), table_name='applicant_profiles')
    op.drop_index(op.f('ix_audit_logs_entity_id'), table_name='audit_logs')
    op.drop_index(op.f('ix_financial_records_status'), table_name='financial_records')
    
    op.drop_constraint('fk_officer_actions_org', 'officer_actions', type_='foreignkey')
    op.drop_constraint('fk_score_results_org', 'score_results', type_='foreignkey')
    op.drop_constraint('fk_document_chunks_org', 'document_chunks', type_='foreignkey')
    op.drop_constraint('fk_financial_records_org', 'financial_records', type_='foreignkey')
    
    op.drop_column('officer_actions', 'organization_id')
    op.drop_column('score_results', 'organization_id')
    op.drop_column('document_chunks', 'organization_id')
    op.drop_column('financial_records', 'organization_id')
