"""
test_officers_api.py — API integration tests for the officers endpoints.

Covers:
- GET /officers/queue: unauthorized returns 401
- GET /officers/queue: applicant (no officer profile) gets 403
- POST /officers/applicants/{id}/decision: unauthorized returns 401
- POST /officers/compare: unauthorized returns 401
"""
import uuid
import pytest
from unittest.mock import MagicMock, AsyncMock, patch
from tests.conftest import make_user, make_officer, make_applicant


# ─────────────────────────────────────────────
# GET /officers/queue
# ─────────────────────────────────────────────

async def test_get_queue_unauthorized(unauth_client):
    """No token returns 401."""
    response = await unauth_client.get("/api/v1/officers/queue")
    assert response.status_code == 401


async def test_get_queue_applicant_no_officer_profile_returns_403(mock_uow):
    """
    RBAC TEST: Applicant who has no officer profile gets 403.
    The get_current_officer dependency raises ForbiddenException
    when no officer profile is found.
    """
    from app.main import app
    from app.api.dependencies.uow import get_uow
    from app.api.dependencies.auth import get_current_user
    from httpx import AsyncClient, ASGITransport

    applicant = make_user(role="applicant")
    # No officer profile for this user
    mock_uow.officer_profiles.get_by_user_id.return_value = None

    app.dependency_overrides[get_uow] = lambda: mock_uow
    app.dependency_overrides[get_current_user] = lambda: applicant

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.get("/api/v1/officers/queue")

    app.dependency_overrides.clear()
    assert response.status_code == 403


# ─────────────────────────────────────────────
# POST /officers/applicants/{id}/decision
# ─────────────────────────────────────────────

async def test_record_decision_unauthorized(unauth_client):
    """No token returns 401."""
    applicant_id = uuid.uuid4()
    response = await unauth_client.post(
        f"/api/v1/officers/applicants/{applicant_id}/decision",
        json={"decision": "approve", "notes": "Looks fine"},
    )
    assert response.status_code == 401


async def test_record_decision_invalid_decision_value(officer_client, mock_uow, officer_profile):
    """Invalid decision enum value returns 422."""
    applicant_id = uuid.uuid4()
    response = await officer_client.post(
        f"/api/v1/officers/applicants/{applicant_id}/decision",
        json={"decision": "INVALID_DECISION", "notes": "test"},
    )
    assert response.status_code == 422


# ─────────────────────────────────────────────
# POST /officers/compare
# ─────────────────────────────────────────────

async def test_compare_applicants_unauthorized(unauth_client):
    """No token returns 401."""
    response = await unauth_client.post(
        "/api/v1/officers/compare",
        json={"applicant_ids": [str(uuid.uuid4()), str(uuid.uuid4())]},
    )
    assert response.status_code == 401


async def test_compare_applicants_empty_list_returns_200(officer_client, mock_uow):
    """Empty applicant_ids list is valid, returns 200 with empty results."""
    with patch(
        "app.services.officer_service.OfficerService.compare_applicants",
        new=AsyncMock(return_value=[]),
    ):
        response = await officer_client.post(
            "/api/v1/officers/compare",
            json={"applicant_ids": []},
        )
    assert response.status_code == 200
    assert response.json() == []
