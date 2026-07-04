from fastapi import APIRouter, Depends, status
from typing import Any, List
import uuid

from app.schemas.officer import OfficerActionCreate, OfficerActionResponse, CompareApplicantsRequest, ApplicantComparisonResponse
from app.schemas.applicant import ApplicantProfileResponse
from fastapi_pagination import Page
from app.services.officer_service import OfficerService
from app.api.dependencies.organization import get_current_officer
from app.api.dependencies.uow import get_uow
from app.core.uow import UnitOfWork
from app.models.organization import OfficerProfile

router = APIRouter()

@router.get("/queue", response_model=Page[ApplicantProfileResponse])
async def get_queue(
    officer: OfficerProfile = Depends(get_current_officer),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Get the applicant queue for the officer."""
    return await OfficerService.get_queue(uow, officer)

@router.post("/applicants/{id}/decision", response_model=OfficerActionResponse)
async def record_decision(
    id: uuid.UUID,
    action: OfficerActionCreate,
    officer: OfficerProfile = Depends(get_current_officer),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Record an officer's decision on an applicant."""
    async with uow:
        result = await OfficerService.record_decision(uow, id, action, officer)
        await uow.commit()
        return result

@router.post("/compare", response_model=List[ApplicantComparisonResponse])
async def compare_applicants(
    req: CompareApplicantsRequest,
    officer: OfficerProfile = Depends(get_current_officer),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Compare multiple applicants side by side."""
    return await OfficerService.compare_applicants(uow, req.applicant_ids, officer)
