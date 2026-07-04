from fastapi import APIRouter, Depends, status
from typing import Any
import uuid

from app.schemas.ai import AIExplanationResponse
from app.services.ai_service import AIService
from app.api.dependencies.auth import get_current_user
from app.core.exceptions import ForbiddenException
from app.api.dependencies.uow import get_uow
from app.core.uow import UnitOfWork
from app.models.user import User

router = APIRouter()

@router.get("/explanations/applicant", response_model=AIExplanationResponse)
async def get_applicant_explanation(
    applicant_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Get the AI explanation for the applicant."""
    if current_user.role.value not in ["admin", "officer"] and current_user.id != applicant_id:
        raise ForbiddenException("Not authorized to access this applicant's resources")
    return await AIService.get_explanation(uow, applicant_id)

@router.get("/explanations/officer", response_model=AIExplanationResponse)
async def get_officer_explanation(
    applicant_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Get the detailed AI explanation for the loan officer."""
    if current_user.role.value not in ["admin", "officer"]:
        raise ForbiddenException("Only officers can access this detailed explanation")
    return await AIService.get_explanation(uow, applicant_id)
