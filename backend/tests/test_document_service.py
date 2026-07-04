"""
test_document_service.py — Unit tests for DocumentService.

Covers:
- upload_document happy path
- upload_document applicant not found
- get_document happy path
- get_document not found
- delete_document happy path
- delete_document not found
"""
import uuid
import pytest
from unittest.mock import AsyncMock, MagicMock, patch
from fastapi import UploadFile
from io import BytesIO

from app.services.document_service import DocumentService
from app.core.exceptions import NotFoundException
from tests.conftest import make_applicant


def make_upload_file(content: bytes = b"data", filename="test.pdf", content_type="application/pdf"):
    file = MagicMock(spec=UploadFile)
    file.filename = filename
    file.content_type = content_type
    file.size = len(content)
    file.read = AsyncMock(return_value=content)
    file.seek = AsyncMock()
    return file


# ─────────────────────────────────────────────
# upload_document
# ─────────────────────────────────────────────

async def test_upload_document_happy_path(mock_uow):
    """Happy path: valid applicant + file creates record and dispatches task."""
    applicant = make_applicant()
    mock_uow.applicants.get.return_value = applicant

    mock_record = MagicMock()
    mock_record.id = uuid.uuid4()
    mock_uow.documents.create.return_value = mock_record

    file = make_upload_file()

    with patch("app.services.document_service.parse_document") as mock_task:
        mock_task.delay = MagicMock()
        result = await DocumentService.upload_document(mock_uow, applicant.id, file)

    mock_task.delay.assert_called_once_with(str(mock_record.id))
    assert result == mock_record


async def test_upload_document_applicant_not_found_raises(mock_uow):
    """Missing applicant raises NotFoundException."""
    mock_uow.applicants.get.return_value = None
    file = make_upload_file()

    with pytest.raises(NotFoundException, match="Applicant not found"):
        await DocumentService.upload_document(mock_uow, uuid.uuid4(), file)


# ─────────────────────────────────────────────
# get_document
# ─────────────────────────────────────────────

async def test_get_document_happy_path(mock_uow):
    """Returns the record when found."""
    record = MagicMock()
    record.id = uuid.uuid4()
    mock_uow.documents.get.return_value = record

    result = await DocumentService.get_document(mock_uow, record.id)
    assert result == record


async def test_get_document_not_found_raises(mock_uow):
    """Missing document raises NotFoundException."""
    mock_uow.documents.get.return_value = None

    with pytest.raises(NotFoundException, match="Document not found"):
        await DocumentService.get_document(mock_uow, uuid.uuid4())


# ─────────────────────────────────────────────
# delete_document
# ─────────────────────────────────────────────

async def test_delete_document_happy_path(mock_uow):
    """Deletes existing document and returns success message."""
    record = MagicMock()
    record.id = uuid.uuid4()
    mock_uow.documents.get.return_value = record

    result = await DocumentService.delete_document(mock_uow, record.id)
    mock_uow.documents.delete.assert_called_once_with(mock_uow.db, record.id)
    assert "deleted" in result["message"]


async def test_delete_document_not_found_raises(mock_uow):
    """Missing document raises NotFoundException."""
    mock_uow.documents.get.return_value = None

    with pytest.raises(NotFoundException):
        await DocumentService.delete_document(mock_uow, uuid.uuid4())
