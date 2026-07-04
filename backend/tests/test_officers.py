"""
test_officers.py — Original officer endpoint unauthenticated tests.
Updated to use the unauth_client fixture from conftest.
"""
import uuid
import pytest
from httpx import AsyncClient


async def test_get_queue_unauthorized(unauth_client: AsyncClient):
    response = await unauth_client.get("/api/v1/officers/queue")
    assert response.status_code == 401


async def test_record_decision_unauthorized(unauth_client: AsyncClient):
    applicant_id = uuid.uuid4()
    response = await unauth_client.post(
        f"/api/v1/officers/applicants/{applicant_id}/decision",
        json={"decision": "approve", "notes": "Looks good"},
    )
    assert response.status_code == 401


async def test_compare_applicants_unauthorized(unauth_client: AsyncClient):
    response = await unauth_client.post(
        "/api/v1/officers/compare",
        json={"applicant_ids": [str(uuid.uuid4()), str(uuid.uuid4())]},
    )
    assert response.status_code == 401
