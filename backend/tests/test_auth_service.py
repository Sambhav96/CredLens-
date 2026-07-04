"""
test_auth_service.py — Unit tests for AuthService.

Covers:
- signup happy path
- signup duplicate email
- authenticate happy path (returns tokens)
- authenticate with wrong password
- authenticate with inactive user
- change_password happy path
- change_password with wrong old password
- change_password user not found
- delete_user happy path (applicant cascade)
- delete_user not found
"""
import uuid
import pytest
from unittest.mock import AsyncMock, MagicMock, patch

from app.services.auth_service import AuthService
from app.schemas.auth import UserCreate, ChangePasswordRequest
from app.core.exceptions import BadRequestException, UnauthorizedException, NotFoundException
from tests.conftest import make_user, make_applicant


# ─────────────────────────────────────────────
# Signup
# ─────────────────────────────────────────────

async def test_signup_happy_path(mock_uow):
    """New email creates user successfully."""
    mock_uow.users.get_by_email.return_value = None

    new_user = make_user(role="applicant", email="new@test.com")
    mock_uow.users.create.return_value = new_user

    user_in = UserCreate(email="new@test.com", password="Str0ngPass!", role="applicant")

    with patch("app.services.auth_service.UserResponse") as MockResponse:
        mock_resp = MagicMock()
        mock_resp.email = "new@test.com"
        MockResponse.model_validate.return_value = mock_resp

        result = await AuthService.signup(mock_uow, user_in)

    mock_uow.users.get_by_email.assert_called_once_with(mock_uow.db, email="new@test.com")
    mock_uow.users.create.assert_called_once()
    assert result.email == "new@test.com"


async def test_signup_duplicate_email_raises(mock_uow):
    """Duplicate email raises BadRequestException."""
    existing_user = make_user(email="dup@test.com")
    mock_uow.users.get_by_email.return_value = existing_user

    user_in = UserCreate(email="dup@test.com", password="Str0ngPass!")
    with pytest.raises(BadRequestException, match="already exists"):
        await AuthService.signup(mock_uow, user_in)


# ─────────────────────────────────────────────
# Authentication
# ─────────────────────────────────────────────

async def test_authenticate_happy_path(mock_uow):
    """Valid credentials return tokens."""
    from app.core.security import get_password_hash
    user = make_user(email="a@b.com", is_active=True)
    user.hashed_password = get_password_hash("correct_pass")
    mock_uow.users.get_by_email.return_value = user

    mock_refresh = MagicMock()
    mock_refresh.token = "refresh-token-abc"

    with patch("app.services.auth_service.TokenService") as MockTokenService:
        MockTokenService.create_refresh_token = AsyncMock(return_value=mock_refresh)
        MockTokenService.create_session = AsyncMock()

        result = await AuthService.authenticate(
            mock_uow, "a@b.com", "correct_pass", "test-agent", "127.0.0.1"
        )

    assert "access_token" in result
    assert result["token_type"] == "bearer"


async def test_authenticate_wrong_password_raises(mock_uow):
    """Wrong password raises UnauthorizedException."""
    from app.core.security import get_password_hash
    user = make_user(email="a@b.com")
    user.hashed_password = get_password_hash("correct_pass")
    mock_uow.users.get_by_email.return_value = user

    with pytest.raises(UnauthorizedException):
        await AuthService.authenticate(mock_uow, "a@b.com", "WRONG", "", "")


async def test_authenticate_unknown_user_raises(mock_uow):
    """Non-existent email raises UnauthorizedException."""
    mock_uow.users.get_by_email.return_value = None
    with pytest.raises(UnauthorizedException):
        await AuthService.authenticate(mock_uow, "ghost@b.com", "pass", "", "")


async def test_authenticate_inactive_user_raises(mock_uow):
    """Inactive user raises BadRequestException."""
    from app.core.security import get_password_hash
    user = make_user(email="a@b.com", is_active=False)
    user.hashed_password = get_password_hash("correct_pass")
    mock_uow.users.get_by_email.return_value = user

    with pytest.raises(BadRequestException, match="Inactive"):
        await AuthService.authenticate(mock_uow, "a@b.com", "correct_pass", "", "")


# ─────────────────────────────────────────────
# Change Password
# ─────────────────────────────────────────────

async def test_change_password_happy_path(mock_uow):
    """Correct old password updates to new password."""
    from app.core.security import get_password_hash
    user = make_user()
    user.hashed_password = get_password_hash("old_pass")
    mock_uow.users.get.return_value = user

    req = ChangePasswordRequest(old_password="old_pass", new_password="New_Str0ng!")
    result = await AuthService.change_password(mock_uow, user.id, req)

    mock_uow.users.update.assert_called_once()
    assert result["message"] == "Password changed successfully"


async def test_change_password_wrong_old_password_raises(mock_uow):
    """Wrong old password raises BadRequestException."""
    from app.core.security import get_password_hash
    user = make_user()
    user.hashed_password = get_password_hash("old_pass")
    mock_uow.users.get.return_value = user

    req = ChangePasswordRequest(old_password="WRONG", new_password="New_Str0ng!")
    with pytest.raises(BadRequestException, match="Invalid old password"):
        await AuthService.change_password(mock_uow, user.id, req)


async def test_change_password_user_not_found_raises(mock_uow):
    """Non-existent user raises NotFoundException."""
    mock_uow.users.get.return_value = None
    req = ChangePasswordRequest(old_password="pass", new_password="New_Str0ng!")
    with pytest.raises(NotFoundException):
        await AuthService.change_password(mock_uow, uuid.uuid4(), req)


# ─────────────────────────────────────────────
# Delete User
# ─────────────────────────────────────────────

async def test_delete_user_applicant_cascades(mock_uow):
    """Deleting an applicant user also soft-deletes their profile."""
    user = make_user(role="applicant")
    profile = make_applicant(user_id=user.id)
    mock_uow.users.get.return_value = user
    mock_uow.applicants.get_by_user_id.return_value = profile

    result = await AuthService.delete_user(mock_uow, user.id)

    mock_uow.users.delete.assert_called_once()
    # Verify the profile was also soft-deleted (cascade)
    mock_uow.applicants.delete.assert_called_once()
    # Ensure the profile.id was passed as arg
    call_args = mock_uow.applicants.delete.call_args
    assert profile.id in call_args[0]
    assert "soft-deleted" in result["message"]


async def test_delete_user_not_found_raises(mock_uow):
    """Deleting non-existent user raises NotFoundException."""
    mock_uow.users.get.return_value = None
    with pytest.raises(NotFoundException):
        await AuthService.delete_user(mock_uow, uuid.uuid4())


async def test_delete_user_officer_no_applicant_cascade(mock_uow):
    """Deleting an officer user does NOT try to cascade to applicant profiles."""
    user = make_user(role="officer")
    mock_uow.users.get.return_value = user

    result = await AuthService.delete_user(mock_uow, user.id)

    mock_uow.users.delete.assert_called_once()
    mock_uow.applicants.delete.assert_not_called()
    assert "soft-deleted" in result["message"]
