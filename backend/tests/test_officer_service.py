"""
test_officer_service.py — Unit tests for OfficerService.

Covers:
- record_decision happy path
- record_decision applicant not found
- record_decision cross-org tenant isolation (P0 critical)
- compare_applicants happy path
- compare_applicants cross-org filtering (tenant isolation)
- compare_applicants empty list
"""
import uuid
import pytest
from unittest.mock import AsyncMock, MagicMock, patch

from app.services.officer_service import OfficerService
from app.schemas.officer import OfficerActionCreate
from app.core.exceptions import NotFoundException
from tests.conftest import make_user, make_officer, make_applicant


# ─────────────────────────────────────────────
# record_decision
# ─────────────────────────────────────────────

async def test_record_decision_happy_path(mock_uow):
    """Officer can record decision on their org's applicant."""
    org_id = uuid.uuid4()
    officer = make_officer(org_id=org_id)
    applicant = make_applicant(org_id=org_id)

    mock_uow.applicants.get.return_value = applicant
    mock_uow.score_results.get_by_applicant.return_value = None

    mock_action = MagicMock()
    mock_action.id = uuid.uuid4()
    mock_uow.officer_actions.create.return_value = mock_action

    action = OfficerActionCreate(decision="approve", notes="Looks good")
    result = await OfficerService.record_decision(mock_uow, applicant.id, action, officer)

    mock_uow.officer_actions.create.assert_called_once()
    assert result == mock_action


async def test_record_decision_applicant_not_found_raises(mock_uow):
    """Missing applicant raises NotFoundException."""
    officer = make_officer()
    mock_uow.applicants.get.return_value = None

    action = OfficerActionCreate(decision="reject", notes=None)
    with pytest.raises(NotFoundException):
        await OfficerService.record_decision(mock_uow, uuid.uuid4(), action, officer)


async def test_record_decision_cross_org_raises(mock_uow):
    """
    P0 TENANT ISOLATION:
    Officer from Org A cannot record decision on applicant from Org B.
    """
    org_a = uuid.uuid4()
    org_b = uuid.uuid4()
    officer = make_officer(org_id=org_a)
    foreign_applicant = make_applicant(org_id=org_b)
    mock_uow.applicants.get.return_value = foreign_applicant

    action = OfficerActionCreate(decision="approve", notes=None)
    with pytest.raises(NotFoundException, match="Applicant not found"):
        await OfficerService.record_decision(mock_uow, foreign_applicant.id, action, officer)


# ─────────────────────────────────────────────
# compare_applicants
# ─────────────────────────────────────────────

async def test_compare_applicants_happy_path(mock_uow):
    """Officer gets comparison data for applicants in their org."""
    org_id = uuid.uuid4()
    officer = make_officer(org_id=org_id)
    ap1 = make_applicant(org_id=org_id)
    ap2 = make_applicant(org_id=org_id)

    mock_uow.applicants.get.side_effect = [ap1, ap2]
    mock_uow.score_results.get_by_applicant.return_value = None

    # Patch ApplicantComparisonResponse so Pydantic doesn't validate MagicMock fields
    mock_comparison = MagicMock()
    with patch("app.services.officer_service.ApplicantComparisonResponse", return_value=mock_comparison):
        results = await OfficerService.compare_applicants(mock_uow, [ap1.id, ap2.id], officer)

    assert len(results) == 2


async def test_compare_applicants_excludes_foreign_orgs(mock_uow):
    """
    P0 TENANT ISOLATION:
    Officer from Org A only gets their own org's applicants.
    Foreign org applicants are silently excluded.
    """
    org_a = uuid.uuid4()
    org_b = uuid.uuid4()
    officer = make_officer(org_id=org_a)
    own_ap = make_applicant(org_id=org_a)
    foreign_ap = make_applicant(org_id=org_b)

    mock_uow.applicants.get.side_effect = [own_ap, foreign_ap]
    mock_uow.score_results.get_by_applicant.return_value = None

    mock_comparison = MagicMock()
    with patch("app.services.officer_service.ApplicantComparisonResponse", return_value=mock_comparison):
        results = await OfficerService.compare_applicants(mock_uow, [own_ap.id, foreign_ap.id], officer)

    # Only own org's applicant included
    assert len(results) == 1


async def test_compare_applicants_empty_result(mock_uow):
    """Empty list of IDs returns empty results."""
    officer = make_officer()
    results = await OfficerService.compare_applicants(mock_uow, [], officer)
    assert results == []
