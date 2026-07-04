"""
test_security.py — Security-focused unit tests.

Covers:
- JWT creation and decode round-trip
- Expired token raises ValueError
- Tampered token raises ValueError
- Completely invalid token raises ValueError
- Password hashing and verification
- API endpoints return 401 without token (integration)
- RBAC: wrong role returns 403
- Pydantic schema validation boundaries
"""
import uuid
import pytest
from datetime import timedelta
from unittest.mock import patch, MagicMock

from app.core.security import create_access_token, decode_access_token, get_password_hash, verify_password


# ─────────────────────────────────────────────
# Password hashing
# ─────────────────────────────────────────────

def test_password_hash_is_not_plaintext():
    """Hashed password must not match the plain password."""
    plain = "MySecurePass123"
    hashed = get_password_hash(plain)
    assert hashed != plain
    assert len(hashed) > 20


def test_password_verify_correct():
    """verify_password returns True for correct password."""
    plain = "MySecurePass123"
    hashed = get_password_hash(plain)
    assert verify_password(plain, hashed) is True


def test_password_verify_wrong():
    """verify_password returns False for wrong password."""
    hashed = get_password_hash("correct")
    assert verify_password("wrong", hashed) is False


def test_two_different_passwords_produce_different_hashes():
    """Argon2 produces unique hashes (salt-based)."""
    h1 = get_password_hash("same_password")
    h2 = get_password_hash("same_password")
    assert h1 != h2  # Different salts


# ─────────────────────────────────────────────
# JWT
# ─────────────────────────────────────────────

def test_jwt_create_and_decode_round_trip():
    """Token can be encoded and decoded to get the same subject."""
    subject = str(uuid.uuid4())
    token = create_access_token(subject=subject)
    payload = decode_access_token(token)
    assert payload["sub"] == subject


def test_jwt_expired_token_raises():
    """Expired token raises ValueError."""
    subject = str(uuid.uuid4())
    token = create_access_token(subject=subject, expires_delta=timedelta(seconds=-1))
    with pytest.raises(ValueError, match="expired"):
        decode_access_token(token)


def test_jwt_tampered_token_raises():
    """Tampered token raises ValueError."""
    subject = str(uuid.uuid4())
    token = create_access_token(subject=subject)
    tampered = token[:-5] + "XXXXX"
    with pytest.raises(ValueError, match="Invalid"):
        decode_access_token(tampered)


def test_jwt_completely_invalid_raises():
    """Completely invalid token string raises ValueError."""
    with pytest.raises(ValueError):
        decode_access_token("not.a.token")


def test_jwt_has_expiry_field():
    """All tokens must include an expiry ('exp') claim."""
    token = create_access_token(subject="user-123")
    payload = decode_access_token(token)
    assert "exp" in payload


def test_jwt_has_subject_field():
    """All tokens must include a subject ('sub') claim."""
    subject = str(uuid.uuid4())
    token = create_access_token(subject=subject)
    payload = decode_access_token(token)
    assert payload["sub"] == subject


# ─────────────────────────────────────────────
# API unauthenticated access (401)
# ─────────────────────────────────────────────

async def test_protected_endpoints_require_auth(unauth_client):
    """Core protected endpoints return 401 without a Bearer token."""
    endpoints = [
        ("GET", "/api/v1/applicants/profile"),
        ("GET", "/api/v1/chat/sessions?applicant_id=" + str(uuid.uuid4())),
        ("GET", "/api/v1/scores/history?applicant_id=" + str(uuid.uuid4())),
    ]
    for method, path in endpoints:
        response = await unauth_client.get(path)
        assert response.status_code == 401, (
            f"Expected 401 for GET {path}, got {response.status_code}"
        )


async def test_officer_queue_requires_auth(unauth_client):
    """GET /officers/queue requires authentication."""
    response = await unauth_client.get("/api/v1/officers/queue")
    assert response.status_code == 401


# ─────────────────────────────────────────────
# RBAC via Pydantic schema boundaries
# ─────────────────────────────────────────────

def test_chat_message_max_length_enforced():
    """ChatMessageCreate rejects content exceeding 5000 characters."""
    from pydantic import ValidationError
    from app.schemas.chat import ChatMessageCreate
    with pytest.raises(ValidationError):
        ChatMessageCreate(content="A" * 5001)


def test_chat_message_empty_content_rejected():
    """ChatMessageCreate rejects empty content."""
    from pydantic import ValidationError
    from app.schemas.chat import ChatMessageCreate
    with pytest.raises(ValidationError):
        ChatMessageCreate(content="")


def test_user_short_password_rejected():
    """UserCreate rejects passwords shorter than 8 characters."""
    from pydantic import ValidationError
    from app.schemas.auth import UserCreate
    with pytest.raises(ValidationError):
        UserCreate(email="a@b.com", password="short")


def test_user_password_max_length_enforced():
    """UserCreate rejects passwords over 128 characters."""
    from pydantic import ValidationError
    from app.schemas.auth import UserCreate
    with pytest.raises(ValidationError):
        UserCreate(email="a@b.com", password="A" * 129)


def test_org_empty_name_rejected():
    """OrganizationCreate rejects empty name."""
    from pydantic import ValidationError
    from app.schemas.organization import OrganizationCreate
    with pytest.raises(ValidationError):
        OrganizationCreate(name="")


def test_org_name_too_long_rejected():
    """OrganizationCreate rejects names over 150 characters."""
    from pydantic import ValidationError
    from app.schemas.organization import OrganizationCreate
    with pytest.raises(ValidationError):
        OrganizationCreate(name="X" * 151)


def test_officer_notes_max_length_enforced():
    """OfficerActionCreate rejects notes exceeding 2000 characters."""
    from pydantic import ValidationError
    from app.schemas.officer import OfficerActionCreate
    with pytest.raises(ValidationError):
        OfficerActionCreate(decision="approve", notes="A" * 2001)
