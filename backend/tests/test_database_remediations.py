import pytest
import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.document_repository import DocumentChunkRepository
from app.repositories.base import BaseRepository
from app.services.auth_service import AuthService
from app.models.document import DocumentChunk
from app.models.user import User
from app.models.applicant import ApplicantProfile
from unittest.mock import AsyncMock, MagicMock

@pytest.mark.asyncio
async def test_base_repository_soft_delete():
    # Arrange — use a real SQLAlchemy-mapped model (User has is_deleted via IsDeletedMixin)
    from app.models.user import User
    repo = BaseRepository(User)
    
    mock_db = AsyncMock(spec=AsyncSession)
    mock_result = MagicMock()
    mock_result.rowcount = 1
    mock_db.execute.return_value = mock_result
    
    # Act
    result = await repo.delete(mock_db, id=uuid.uuid4())
    
    # Assert
    assert result is True
    mock_db.execute.assert_called_once()
    assert mock_db.flush.called

@pytest.mark.asyncio
async def test_find_similar_chunks():
    # Arrange
    repo = DocumentChunkRepository()
    mock_db = AsyncMock(spec=AsyncSession)
    
    mock_chunk1 = DocumentChunk(id=uuid.uuid4(), content="Chunk 1", embedding=[0.1] * 1536)
    mock_chunk2 = DocumentChunk(id=uuid.uuid4(), content="Chunk 2", embedding=[0.2] * 1536)
    
    mock_result = MagicMock()
    mock_result.scalars().all.return_value = [mock_chunk1, mock_chunk2]
    mock_db.execute.return_value = mock_result
    
    # Act
    org_id = uuid.uuid4()
    results = await repo.find_similar_chunks(mock_db, embedding=[0.1] * 1536, organization_id=org_id, limit=2)
    
    # Assert
    assert len(results) == 2
    assert results[0].content == "Chunk 1"
    mock_db.execute.assert_called_once()

@pytest.mark.asyncio
async def test_auth_service_application_cascade_delete():
    # Arrange
    mock_uow = AsyncMock()
    user_id = uuid.uuid4()
    
    mock_user = User(id=user_id, role="applicant", is_deleted=False)
    mock_profile = ApplicantProfile(id=uuid.uuid4(), user_id=user_id, is_deleted=False)
    
    mock_uow.users.get.return_value = mock_user
    mock_uow.applicants.get_by_user_id.return_value = mock_profile
    
    # Act
    result = await AuthService.delete_user(mock_uow, user_id)
    
    # Assert
    assert result["message"] == "User and associated business entities soft-deleted successfully"
    mock_uow.users.get.assert_called_with(mock_uow.db, user_id)
    mock_uow.users.delete.assert_called_with(mock_uow.db, user_id)
    mock_uow.applicants.delete.assert_called_with(mock_uow.db, mock_profile.id)

@pytest.mark.asyncio
async def test_global_soft_delete_filtering():
    # Arrange
    from app.core.database import _add_soft_delete_criteria
    from sqlalchemy.orm import ORMExecuteState
    
    class MockSession:
        info = {}
        
    class MockStatement:
        def options(self, arg):
            return "options_applied"
            
    class MockExecuteState:
        session = MockSession()
        statement = MockStatement()
        is_column_load = False
        is_relationship_load = False
        
    state = MockExecuteState()
    
    # Act
    _add_soft_delete_criteria(state)
    
    # Assert
    assert state.statement == "options_applied"

@pytest.mark.asyncio
async def test_admin_bypass_soft_delete():
    # Arrange
    from app.core.database import _add_soft_delete_criteria
    
    class MockSession:
        info = {"bypass_soft_delete": True}
        
    class MockStatement:
        pass
        
    class MockExecuteState:
        session = MockSession()
        statement = MockStatement()
        
    state = MockExecuteState()
    
    # Act
    _add_soft_delete_criteria(state)
    
    # Assert
    # Since bypass is true, statement options should NOT be called.
    assert not hasattr(state.statement, "options") or state.statement == MockExecuteState.statement
