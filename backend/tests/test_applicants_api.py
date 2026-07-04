"""
test_applicants_api.py — API integration tests for the applicants endpoint.

Covers:
- GET /applicants/profile: unauthorized returns 401
- GET /applicants/profile: officer cannot access (wrong role → 403)
- PATCH /applicants/profile: unauthorized returns 401
- PATCH /applicants/profile: address too long → 422
- PATCH /applicants/profile: occupation too long → 422
- PATCH /applicants/profile: negative income → 422
- PATCH /applicants/profile: full_name too long → 422
- DELETE /applicants/profile: unauthorized returns 401
"""
import uuid
import pytest
from unittest.mock import AsyncMock, MagicMock, patch
from tests.conftest import make_user, make_applicant


# ─────────────────────────────────────────────
# GET /applicants/profile
# ─────────────────────────────────────────────

async def test_get_profile_unauthorized(unauth_client):
    """No token returns 401."""
    response = await unauth_client.get("/api/v1/applicants/profile")
    assert response.status_code == 401


async def test_get_profile_wrong_role_forbidden(mock_uow):
    """
    RBAC TEST: Officer role gets 403 on /applicants/profile.
    The endpoint uses require_role('applicant').
    """
    from app.main import app
    from app.api.dependencies.uow import get_uow
    from app.api.dependencies.auth import get_current_user
    from httpx import AsyncClient, ASGITransport

    officer = make_user(role="officer")
    app.dependency_overrides[get_uow] = lambda: mock_uow
    app.dependency_overrides[get_current_user] = lambda: officer

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.get("/api/v1/applicants/profile")

    app.dependency_overrides.clear()
    assert response.status_code == 403


# ─────────────────────────────────────────────
# PATCH /applicants/profile — Pydantic validation boundary tests
# ─────────────────────────────────────────────

async def test_update_profile_unauthorized(unauth_client):
    """No token returns 401."""
    response = await unauth_client.patch(
        "/api/v1/applicants/profile",
        json={"full_name": "Alice"},
    )
    assert response.status_code == 401


async def test_update_profile_address_too_long(app_client):
    """Address exceeding 255 chars returns 422."""
    response = await app_client.patch(
        "/api/v1/applicants/profile",
        json={"address": "A" * 256},
    )
    assert response.status_code == 422


async def test_update_profile_occupation_too_long(app_client):
    """Occupation exceeding 100 chars returns 422."""
    response = await app_client.patch(
        "/api/v1/applicants/profile",
        json={"occupation": "X" * 101},
    )
    assert response.status_code == 422


async def test_update_profile_negative_income_rejected(app_client):
    """Negative monthly_income returns 422."""
    response = await app_client.patch(
        "/api/v1/applicants/profile",
        json={"monthly_income": -100.0},
    )
    assert response.status_code == 422


async def test_update_profile_full_name_too_long(app_client):
    """full_name exceeding 100 chars returns 422."""
    response = await app_client.patch(
        "/api/v1/applicants/profile",
        json={"full_name": "A" * 101},
    )
    assert response.status_code == 422


async def test_update_profile_full_name_empty_rejected(app_client):
    """full_name with empty string (min_length=1) returns 422."""
    response = await app_client.patch(
        "/api/v1/applicants/profile",
        json={"full_name": ""},
    )
    assert response.status_code == 422


# ─────────────────────────────────────────────
# DELETE /applicants/profile
# ─────────────────────────────────────────────

async def test_delete_profile_unauthorized(unauth_client):
    """No token returns 401."""
    response = await unauth_client.delete("/api/v1/applicants/profile")
    assert response.status_code == 401
