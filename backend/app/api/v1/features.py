from fastapi import APIRouter, Depends, status
from typing import Any
import uuid

from app.schemas.feature import FeatureSnapshotResponse
from app.services.feature_service import FeatureService
from app.api.dependencies.auth import get_current_user
from app.api.dependencies.uow import get_uow
from app.core.uow import UnitOfWork
from app.models.user import User

router = APIRouter()

@router.get("/latest", response_model=FeatureSnapshotResponse)
async def get_latest_features(
    applicant_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Get the latest feature snapshot for an applicant."""
    return await FeatureService.get_latest_features(uow, applicant_id)
