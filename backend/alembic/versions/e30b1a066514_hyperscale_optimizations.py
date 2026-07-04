"""hyperscale_optimizations

Revision ID: e30b1a066514
Revises: e20b1a066513
Create Date: 2026-07-02 11:20:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = 'e30b1a066514'
down_revision = 'e20b1a066513'
branch_labels = None
depends_on = None

def upgrade() -> None:
    # 1. HNSW Index Optimizations
    # Drop old IVFFlat index
    op.execute('DROP INDEX IF EXISTS ix_document_chunks_embedding')
    
    # Create HNSW index for DocumentChunk
    op.execute('''
        CREATE INDEX ix_document_chunks_embedding_hnsw 
        ON document_chunks 
        USING hnsw (embedding vector_cosine_ops) 
        WITH (m = 16, ef_construction = 64)
    ''')
    
    # Create HNSW index for ChatMessage
    op.execute('''
        CREATE INDEX ix_chat_messages_embedding_hnsw 
        ON chat_messages 
        USING hnsw (embedding vector_cosine_ops) 
        WITH (m = 16, ef_construction = 64)
    ''')

    # 2. Time-Based Partitioning for audit_logs
    # Rename old table
    op.execute('ALTER TABLE audit_logs RENAME TO audit_logs_old')
    
    # Create new partitioned table. 
    # Note: Primary key of partitioned table must include the partition key.
    op.execute('''
        CREATE TABLE audit_logs (
            id UUID NOT NULL,
            user_id UUID,
            action VARCHAR NOT NULL,
            entity VARCHAR,
            entity_id VARCHAR,
            metadata_info JSON,
            ip_address VARCHAR,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
            PRIMARY KEY (id, created_at),
            CONSTRAINT fk_audit_logs_user_id_users FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE SET NULL
        ) PARTITION BY RANGE (created_at)
    ''')
    
    # Create a default partition to catch all data initially (can be split later)
    op.execute('CREATE TABLE audit_logs_default PARTITION OF audit_logs DEFAULT')
    
    # Copy data over
    op.execute('INSERT INTO audit_logs SELECT * FROM audit_logs_old')
    
    # Drop old table first to release index names (ix_audit_logs_user_id, etc.)
    op.execute('DROP TABLE audit_logs_old CASCADE')
    
    # Re-create indexes on the new partitioned table
    op.create_index(op.f('ix_audit_logs_user_id'), 'audit_logs', ['user_id'], unique=False)
    op.create_index(op.f('ix_audit_logs_action'), 'audit_logs', ['action'], unique=False)
    op.create_index(op.f('ix_audit_logs_entity_id'), 'audit_logs', ['entity_id'], unique=False)


def downgrade() -> None:
    # 1. Revert Partitioning for audit_logs
    op.execute('ALTER TABLE audit_logs RENAME TO audit_logs_partitioned')
    op.execute('ALTER TABLE audit_logs_default RENAME TO audit_logs')
    op.execute('ALTER TABLE audit_logs DROP CONSTRAINT fk_audit_logs_user_id_users')
    op.execute('ALTER TABLE audit_logs ADD CONSTRAINT fk_audit_logs_user_id_users FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL')
    # Restore original PK (drop the partitioned PK and re-add just id)
    op.execute('ALTER TABLE audit_logs DROP CONSTRAINT audit_logs_pkey CASCADE')
    op.execute('ALTER TABLE audit_logs ADD PRIMARY KEY (id)')
    op.execute('DROP TABLE audit_logs_partitioned CASCADE')

    # 2. Revert HNSW indices
    op.execute('DROP INDEX IF EXISTS ix_chat_messages_embedding_hnsw')
    op.execute('DROP INDEX IF EXISTS ix_document_chunks_embedding_hnsw')
    
    # Recreate IVFFlat
    op.execute('''
        CREATE INDEX ix_document_chunks_embedding 
        ON document_chunks 
        USING ivfflat (embedding vector_cosine_ops) 
        WITH (lists = 100)
    ''')
