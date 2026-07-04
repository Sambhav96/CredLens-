from fastapi import APIRouter, Depends, status
from typing import Any

from app.schemas.applicant import ApplicantProfileUpdate, ApplicantProfileResponse
from app.services.applicant_service import ApplicantService
from app.api.dependencies.auth import require_role
from app.api.dependencies.uow import get_uow
from app.core.uow import UnitOfWork
from app.models.user import User

router = APIRouter()

@router.get("/profile", response_model=ApplicantProfileResponse)
async def get_profile(
    current_user: User = Depends(require_role("applicant")),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Get the current applicant's profile."""
    async with uow:
        result = await ApplicantService.get_or_create_profile(uow, current_user.id)
        await uow.commit()
        return result

@router.patch("/profile", response_model=ApplicantProfileResponse)
async def update_profile(
    data_in: ApplicantProfileUpdate,
    current_user: User = Depends(require_role("applicant")),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Update the current applicant's profile."""
    async with uow:
        result = await ApplicantService.update_profile(uow, current_user.id, data_in)
        await uow.commit()
        return result

@router.delete("/profile", status_code=status.HTTP_204_NO_CONTENT)
async def delete_profile(
    current_user: User = Depends(require_role("applicant")),
    uow: UnitOfWork = Depends(get_uow)
):
    """Soft delete applicant profile."""
    async with uow:
        await ApplicantService.soft_delete_profile(uow, current_user.id)
        await uow.commit()
