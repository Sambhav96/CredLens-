"""
test_uow.py — Unit tests for UnitOfWork transaction management.

Covers:
- commit on success
- rollback on exception (P0 — no dirty state on failure)
- rollback called when exception exits async context manager
"""
import uuid
import pytest
from unittest.mock import AsyncMock

from app.core.uow import UnitOfWork


async def test_uow_commit_on_success():
    """UoW commit() calls the underlying session commit."""
    mock_db = AsyncMock()
    uow = UnitOfWork(db=mock_db)

    await uow.commit()

    mock_db.commit.assert_called_once()


async def test_uow_rollback_on_exception():
    """
    P0 TRANSACTION ROLLBACK TEST:
    If a service raises an exception inside 'async with uow:', the UoW
    must call rollback() and NOT commit dirty state.
    """
    mock_db = AsyncMock()
    uow = UnitOfWork(db=mock_db)

    with pytest.raises(ValueError, match="Service error"):
        async with uow:
            raise ValueError("Service error")

    mock_db.rollback.assert_called_once()
    mock_db.commit.assert_not_called()


async def test_uow_no_rollback_on_clean_exit():
    """UoW does NOT call rollback on clean exit from context manager."""
    mock_db = AsyncMock()
    uow = UnitOfWork(db=mock_db)

    async with uow:
        pass  # No exception

    mock_db.rollback.assert_not_called()


async def test_uow_rollback_called_before_propagation():
    """
    Exception propagates AFTER rollback is triggered.
    Ensures data integrity before caller handles the error.
    """
    mock_db = AsyncMock()
    uow = UnitOfWork(db=mock_db)
    
    rollback_was_called = False

    async def patched_rollback():
        nonlocal rollback_was_called
        rollback_was_called = True

    uow.rollback = patched_rollback

    with pytest.raises(RuntimeError):
        async with uow:
            raise RuntimeError("Simulated DB failure")

    assert rollback_was_called, "Rollback must be called before exception propagates"
