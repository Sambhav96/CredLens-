"""
test_base_repository.py — Unit tests for BaseRepository.

Covers:
- delete() performs soft delete (generates UPDATE, not DELETE)
- delete() returns False when no rows matched
- Hard delete raises ValueError for models without is_deleted
"""
import uuid
import pytest
from unittest.mock import AsyncMock, MagicMock
from sqlalchemy.dialects import postgresql

from app.repositories.base import BaseRepository
from app.models.user import User  # Has is_deleted via IsDeletedMixin


# ─────────────────────────────────────────────
# Soft delete via UPDATE
# ─────────────────────────────────────────────

async def test_soft_delete_generates_update_not_delete():
    """
    delete() on a model with `is_deleted` must generate an UPDATE statement,
    never a DELETE — enforcing the hard delete prohibition.
    """
    repo = BaseRepository(User)
    mock_db = AsyncMock()
    mock_result = MagicMock()
    mock_result.rowcount = 1
    mock_db.execute.return_value = mock_result

    result = await repo.delete(mock_db, id=uuid.uuid4())
    assert result is True

    stmt = mock_db.execute.call_args[0][0]
    compiled = str(stmt.compile(dialect=postgresql.dialect()))
    assert "UPDATE" in compiled.upper()
    assert "is_deleted" in compiled.lower()


async def test_soft_delete_returns_false_for_no_match():
    """delete() returns False when no row matched (entity not found)."""
    repo = BaseRepository(User)
    mock_db = AsyncMock()
    mock_result = MagicMock()
    mock_result.rowcount = 0
    mock_db.execute.return_value = mock_result

    result = await repo.delete(mock_db, id=uuid.uuid4())
    assert result is False


async def test_hard_delete_prohibited_for_model_without_is_deleted():
    """
    Models without `is_deleted` raise ValueError, enforcing the
    no-hard-delete production rule.
    """
    from app.models.base import Base
    from sqlalchemy import String
    from sqlalchemy.orm import mapped_column, Mapped

    class NoDeleteModel(Base):
        __tablename__ = "no_delete_model_test"
        __table_args__ = {"extend_existing": True}
        id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
        name: Mapped[str] = mapped_column(String, default="test")

    repo = BaseRepository(NoDeleteModel)
    mock_db = AsyncMock()

    with pytest.raises(ValueError, match="Hard delete is prohibited"):
        await repo.delete(mock_db, id=uuid.uuid4())
