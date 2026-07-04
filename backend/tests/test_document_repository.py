import pytest
import uuid
from unittest.mock import AsyncMock, MagicMock
from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.document_repository import DocumentChunkRepository
from app.models.document import DocumentChunk, FinancialRecord

pytestmark = pytest.mark.asyncio

async def test_find_similar_chunks_tenant_isolation():
    # Setup mock DB session
    db_mock = AsyncMock(spec=AsyncSession)
    
    # Setup mock query chain
    mock_result = MagicMock()
    mock_scalars = MagicMock()
    mock_scalars.all.return_value = [DocumentChunk(id=uuid.uuid4())]
    mock_result.scalars.return_value = mock_scalars
    db_mock.execute.return_value = mock_result
    
    repo = DocumentChunkRepository()
    
    org_id = uuid.uuid4()
    applicant_id = uuid.uuid4()
    embedding = [0.1] * 1536
    
    chunks = await repo.find_similar_chunks(db_mock, embedding, org_id, applicant_id, limit=5)
    
    # Verify the execute was called
    db_mock.execute.assert_called_once()
    
    # Extract the statement that was passed to execute
    stmt = db_mock.execute.call_args[0][0]
    
    # Convert statement to string to inspect the generated SQL
    compiled = stmt.compile(compile_kwargs={"literal_binds": True})
    sql = str(compiled)
    
    assert "JOIN financial_records ON document_chunks.document_id = financial_records.id" in sql
    assert "document_chunks.organization_id = " in sql
    assert "financial_records.applicant_id = " in sql
    assert "ORDER BY document_chunks.embedding <=>" in sql
    assert "LIMIT 5" in sql
    
    assert len(chunks) == 1
