"""
conftest.py — Global test fixtures for CreditSight+ test suite.

Strategy:
- Uses plain MagicMock objects for all SQLAlchemy model instances.
- Role is set as RoleEnum so both `.value` and `==` comparison work.
- Provides reusable mock UnitOfWork (mock_uow) with all repositories pre-mocked.
  Sync repo methods (like get_query_*) are regular MagicMock, not AsyncMock.
- Provides a FastAPI TestClient with auth bypassed via dependency overrides.
"""
import uuid
import pytest
from unittest.mock import AsyncMock, MagicMock
from datetime import datetime, timezone, date

from httpx import AsyncClient, ASGITransport

from app.models.user import RoleEnum


# ─────────────────────────────────────────────
# Model factories using plain MagicMock
# ─────────────────────────────────────────────

def make_user(
    role: str = "applicant",
    user_id: uuid.UUID | None = None,
    email: str = "test@example.com",
    is_active: bool = True,
) -> MagicMock:
    u = MagicMock()
    u.id = user_id or uuid.uuid4()
    u.email = email
    u.hashed_password = "hashed"
    # Use actual RoleEnum so both `role == "applicant"` and `role.value` work
    u.role = RoleEnum(role)
    u.is_active = is_active
    u.is_verified = True
    u.is_deleted = False
    u.failed_login_attempts = 0
    u.locked_until = None
    u.created_at = datetime.now(timezone.utc)
    u.updated_at = datetime.now(timezone.utc)
    return u


def make_org(org_id: uuid.UUID | None = None) -> MagicMock:
    org = MagicMock()
    org.id = org_id or uuid.uuid4()
    org.name = "TestOrg"
    org.domain = "testorg.com"
    org.is_active = True
    org.is_deleted = False
    return org


def make_officer(
    user_id: uuid.UUID | None = None,
    org_id: uuid.UUID | None = None,
    is_active: bool = True,
) -> MagicMock:
    officer = MagicMock()
    officer.user_id = user_id or uuid.uuid4()
    officer.organization_id = org_id or uuid.uuid4()
    officer.title = "Credit Analyst"
    officer.is_active = is_active
    officer.is_deleted = False
    return officer


def make_applicant(
    applicant_id: uuid.UUID | None = None,
    user_id: uuid.UUID | None = None,
    org_id: uuid.UUID | None = None,
) -> MagicMock:
    from app.models.applicant import KYCStatus, EmploymentType
    ap = MagicMock()
    ap.id = applicant_id or uuid.uuid4()
    ap.user_id = user_id or uuid.uuid4()
    ap.organization_id = org_id or uuid.uuid4()
    ap.full_name = "Jane Doe"
    ap.dob = None
    ap.phone = None
    ap.address = None
    ap.employment_type = None
    ap.monthly_income = None
    ap.occupation = None
    ap.kyc_status = KYCStatus.pending
    ap.is_deleted = False
    ap.completeness_score = 0
    ap.created_at = datetime.now(timezone.utc)
    ap.updated_at = datetime.now(timezone.utc)
    return ap


# ─────────────────────────────────────────────
# Fixtures: Mock UnitOfWork
# ─────────────────────────────────────────────

@pytest.fixture
def mock_uow() -> MagicMock:
    """
    Fully mocked UnitOfWork with:
    - Async methods (get, create, update, delete, etc.) as AsyncMock
    - Sync query builder methods (get_query_*) as regular MagicMock
      so they return a MagicMock Select object, not a coroutine.
    """
    uow = MagicMock()
    uow.db = AsyncMock()
    uow.commit = AsyncMock()
    uow.rollback = AsyncMock()

    for attr in [
        "users", "refresh_tokens", "sessions", "organizations", "invitations",
        "officer_profiles", "applicants", "documents", "features",
        "score_results", "score_history", "ai_explanations",
        "chat_sessions", "chat_messages", "notifications",
        "officer_actions", "saved_filters", "analytics", "audit",
    ]:
        repo_mock = AsyncMock()
        # Sync query-builder methods must NOT be AsyncMock
        repo_mock.get_query_by_organization = MagicMock(return_value=MagicMock())
        repo_mock.get_query_by_applicant = MagicMock(return_value=MagicMock())
        repo_mock.get_query_by_score_result = MagicMock(return_value=MagicMock())
        repo_mock.get_query_by_applicant_id = MagicMock(return_value=MagicMock())
        repo_mock.get_query_by_session = MagicMock(return_value=MagicMock())
        setattr(uow, attr, repo_mock)

    uow.__aenter__ = AsyncMock(return_value=uow)
    uow.__aexit__ = AsyncMock(return_value=False)
    return uow


# ─────────────────────────────────────────────
# Fixtures: Shared model instances
# ─────────────────────────────────────────────

@pytest.fixture
def applicant_user() -> MagicMock:
    return make_user(role="applicant")


@pytest.fixture
def officer_user() -> MagicMock:
    return make_user(role="officer")


@pytest.fixture
def admin_user() -> MagicMock:
    return make_user(role="admin")


@pytest.fixture
def org() -> MagicMock:
    return make_org()


@pytest.fixture
def officer_profile(officer_user, org) -> MagicMock:
    return make_officer(user_id=officer_user.id, org_id=org.id)


@pytest.fixture
def applicant_profile(applicant_user, org) -> MagicMock:
    return make_applicant(user_id=applicant_user.id, org_id=org.id)


# ─────────────────────────────────────────────
# Fixtures: FastAPI AsyncClient with dependency overrides
# ─────────────────────────────────────────────

@pytest.fixture
async def app_client(mock_uow, applicant_user) -> AsyncClient:
    """AsyncClient authenticated as applicant role."""
    from app.main import app
    from app.api.dependencies.uow import get_uow
    from app.api.dependencies.auth import get_current_user

    app.dependency_overrides[get_uow] = lambda: mock_uow
    app.dependency_overrides[get_current_user] = lambda: applicant_user

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        yield client

    app.dependency_overrides.clear()


@pytest.fixture
async def officer_client(mock_uow, officer_user, officer_profile) -> AsyncClient:
    """AsyncClient authenticated as officer role."""
    from app.main import app
    from app.api.dependencies.uow import get_uow
    from app.api.dependencies.auth import get_current_user
    from app.api.dependencies.organization import get_current_officer

    app.dependency_overrides[get_uow] = lambda: mock_uow
    app.dependency_overrides[get_current_user] = lambda: officer_user
    app.dependency_overrides[get_current_officer] = lambda: officer_profile

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        yield client

    app.dependency_overrides.clear()


@pytest.fixture
async def admin_client(mock_uow, admin_user) -> AsyncClient:
    """AsyncClient authenticated as admin role."""
    from app.main import app
    from app.api.dependencies.uow import get_uow
    from app.api.dependencies.auth import get_current_user

    app.dependency_overrides[get_uow] = lambda: mock_uow
    app.dependency_overrides[get_current_user] = lambda: admin_user

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        yield client

    app.dependency_overrides.clear()


@pytest.fixture
async def unauth_client() -> AsyncClient:
    """AsyncClient with no authentication."""
    from app.main import app
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        yield client
