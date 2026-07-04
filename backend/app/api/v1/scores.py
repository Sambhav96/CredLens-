from fastapi import APIRouter, Depends, status
from typing import Any, List
import uuid

from app.schemas.scoring import ScoreResultResponse, ScoreHistoryResponse
from fastapi_pagination import Page
from app.services.scoring_service import ScoringService
from app.api.dependencies.auth import get_current_user
from app.core.exceptions import ForbiddenException
from app.api.dependencies.uow import get_uow
from app.core.uow import UnitOfWork
from app.models.user import User

router = APIRouter()

@router.post("/refresh", status_code=status.HTTP_202_ACCEPTED)
async def refresh_score(
    applicant_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Trigger background score generation."""
    if current_user.role.value not in ["admin", "officer"] and current_user.id != applicant_id:
        raise ForbiddenException("Not authorized to access this applicant's resources")
        
    async with uow:
        result = await ScoringService.refresh_score(uow, applicant_id)
        await uow.commit()
        return result

@router.get("/latest", response_model=ScoreResultResponse)
async def get_latest_score(
    applicant_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Get the latest score result and feature breakdown."""
    if current_user.role.value not in ["admin", "officer"] and current_user.id != applicant_id:
        raise ForbiddenException("Not authorized to access this applicant's resources")
    return await ScoringService.get_latest_score(uow, applicant_id)

@router.get("/history", response_model=Page[ScoreHistoryResponse])
async def get_score_history(
    applicant_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Get the score history for reproducibility and auditing."""
    if current_user.role.value not in ["admin", "officer"] and current_user.id != applicant_id:
        raise ForbiddenException("Not authorized to access this applicant's resources")
    result = await ScoringService.get_score_history(uow, applicant_id)
    if not result:
        return {"items": [], "total": 0, "page": 1, "size": 50, "pages": 0}
    return result
