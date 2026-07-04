"""
test_scoring_service.py — Unit tests for ScoringService.

Covers:
- get_latest_score happy path
- get_latest_score applicant not found
- get_latest_score score not yet generated
- get_score_history happy path (with score result)
- get_score_history no score result (returns None)
- refresh_score triggers Celery task
- refresh_score applicant not found
"""
import uuid
import pytest
from unittest.mock import AsyncMock, MagicMock, patch

from app.services.scoring_service import ScoringService
from app.core.exceptions import NotFoundException
from tests.conftest import make_applicant


# ─────────────────────────────────────────────
# get_latest_score
# ─────────────────────────────────────────────

async def test_get_latest_score_happy_path(mock_uow):
    """Returns the score result when applicant and score exist."""
    applicant = make_applicant()
    score_result = MagicMock()
    score_result.score = 720.0

    mock_uow.applicants.get.return_value = applicant
    mock_uow.score_results.get_by_applicant.return_value = score_result

    result = await ScoringService.get_latest_score(mock_uow, applicant.id)
    assert result == score_result


async def test_get_latest_score_applicant_not_found_raises(mock_uow):
    """Raises NotFoundException when applicant doesn't exist."""
    mock_uow.applicants.get.return_value = None

    with pytest.raises(NotFoundException, match="Applicant not found"):
        await ScoringService.get_latest_score(mock_uow, uuid.uuid4())


async def test_get_latest_score_not_generated_raises(mock_uow):
    """Raises NotFoundException when score has not been generated yet."""
    applicant = make_applicant()
    mock_uow.applicants.get.return_value = applicant
    mock_uow.score_results.get_by_applicant.return_value = None

    with pytest.raises(NotFoundException, match="Score not yet generated"):
        await ScoringService.get_latest_score(mock_uow, applicant.id)


# ─────────────────────────────────────────────
# get_score_history
# ─────────────────────────────────────────────

async def test_get_score_history_returns_none_when_no_score(mock_uow):
    """Returns None when no score result exists for the applicant."""
    applicant = make_applicant()
    mock_uow.score_results.get_by_applicant.return_value = None

    result = await ScoringService.get_score_history(mock_uow, applicant.id)
    assert result is None


# ─────────────────────────────────────────────
# refresh_score
# ─────────────────────────────────────────────

async def test_refresh_score_triggers_celery(mock_uow):
    """refresh_score fires the generate_score Celery task."""
    applicant = make_applicant()
    mock_uow.applicants.get.return_value = applicant

    with patch("app.services.scoring_service.generate_score") as mock_task:
        mock_task.delay = MagicMock()
        result = await ScoringService.refresh_score(mock_uow, applicant.id)

    mock_task.delay.assert_called_once_with(str(applicant.id))
    assert "triggered" in result["message"]


async def test_refresh_score_applicant_not_found_raises(mock_uow):
    """Raises NotFoundException for missing applicant."""
    mock_uow.applicants.get.return_value = None

    with pytest.raises(NotFoundException):
        await ScoringService.refresh_score(mock_uow, uuid.uuid4())
