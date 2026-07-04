from fastapi import APIRouter, Depends
from typing import List
import uuid

from app.api.dependencies.auth import get_current_user
from app.api.dependencies.uow import get_uow
from app.core.uow import UnitOfWork
from app.models.user import User
from app.schemas.audit import AuditLogResponse
from app.services.audit_service import AuditService

router = APIRouter()

@router.get("/timeline/{applicant_id}", response_model=List[AuditLogResponse])
async def get_audit_timeline(
    applicant_id: uuid.UUID,
    uow: UnitOfWork = Depends(get_uow),
    current_user: User = Depends(get_current_user)
):
    """
    Get audit timeline for an applicant.
    """
    return await AuditService.get_applicant_timeline(uow, applicant_id)
