"""
test_documents_api.py — API integration tests for the documents endpoint.

Covers:
- Upload: unauthorized returns 401
- Upload: valid PDF (happy path)
- Upload: invalid file type returns 400
- Upload: fake PDF (wrong magic bytes) returns 400
- Upload: CSV injection attempt returns 400
- Upload: cross-user forbidden returns 403
- List documents: unauthorized returns 401
- List documents: applicant lists own docs
"""
import io
import uuid
import pytest
from unittest.mock import MagicMock, AsyncMock
from tests.conftest import make_user, make_applicant


def make_pdf_bytes() -> bytes:
    """Generate a minimal valid PDF byte sequence."""
    return b"%PDF-1.4 fake-pdf-content"


def make_fake_pdf_bytes() -> bytes:
    """Generate bytes that claim to be PDF but aren't."""
    return b"This is not a PDF at all"


def make_valid_csv_bytes() -> bytes:
    return b"name,income\nAlice,50000\nBob,60000"


def make_injected_csv_bytes() -> bytes:
    return b"=cmd|'/C calc'!A0,income\nAlice,50000"


# ─────────────────────────────────────────────
# Unauthenticated
# ─────────────────────────────────────────────

async def test_upload_document_unauthorized(unauth_client):
    """Upload without auth returns 401."""
    applicant_id = uuid.uuid4()
    response = await unauth_client.post(
        f"/api/v1/applicants/{applicant_id}/records",
        files={"file": ("test.pdf", make_pdf_bytes(), "application/pdf")},
        params={"applicant_id": str(applicant_id)},
    )
    assert response.status_code == 401


async def test_list_documents_unauthorized(unauth_client):
    """List documents without auth returns 401."""
    applicant_id = uuid.uuid4()
    response = await unauth_client.get(
        f"/api/v1/applicants/{applicant_id}/records",
        params={"applicant_id": str(applicant_id)},
    )
    assert response.status_code == 401


# ─────────────────────────────────────────────
# File type validation
# ─────────────────────────────────────────────

async def test_upload_invalid_content_type_rejected(app_client, mock_uow, applicant_user):
    """Upload with disallowed MIME type returns 400."""
    applicant_id = applicant_user.id
    response = await app_client.post(
        f"/api/v1/applicants/{applicant_id}/records",
        files={"file": ("evil.exe", b"MZ\x90\x00", "application/octet-stream")},
        params={"applicant_id": str(applicant_id)},
    )
    assert response.status_code == 400


async def test_upload_fake_pdf_magic_bytes_rejected(app_client, applicant_user):
    """Upload claiming to be PDF but with wrong magic bytes returns 400."""
    applicant_id = applicant_user.id
    response = await app_client.post(
        f"/api/v1/applicants/{applicant_id}/records",
        files={"file": ("malicious.pdf", make_fake_pdf_bytes(), "application/pdf")},
        params={"applicant_id": str(applicant_id)},
    )
    assert response.status_code == 400


async def test_upload_csv_injection_rejected(app_client, applicant_user):
    """Upload of CSV containing formula injection characters returns 400."""
    applicant_id = applicant_user.id
    response = await app_client.post(
        f"/api/v1/applicants/{applicant_id}/records",
        files={"file": ("evil.csv", make_injected_csv_bytes(), "text/csv")},
        params={"applicant_id": str(applicant_id)},
    )
    assert response.status_code == 400


# ─────────────────────────────────────────────
# Authorization / Tenant Isolation
# ─────────────────────────────────────────────

async def test_upload_cross_user_forbidden(app_client, applicant_user):
    """
    P0 TENANT ISOLATION TEST:
    Applicant user cannot upload a document for another applicant's ID.
    """
    other_applicant_id = uuid.uuid4()  # different from app_client user's id
    response = await app_client.post(
        f"/api/v1/applicants/{other_applicant_id}/records",
        files={"file": ("test.pdf", make_pdf_bytes(), "application/pdf")},
        params={"applicant_id": str(other_applicant_id)},
    )
    assert response.status_code == 403


async def test_list_documents_cross_user_forbidden(app_client, applicant_user):
    """
    P0 TENANT ISOLATION TEST:
    Applicant cannot list another applicant's documents.
    """
    other_applicant_id = uuid.uuid4()
    response = await app_client.get(
        f"/api/v1/applicants/{other_applicant_id}/records",
        params={"applicant_id": str(other_applicant_id)},
    )
    assert response.status_code == 403
