from fastapi import APIRouter, Depends, status
from typing import Any, List
import uuid

from app.schemas.notification import NotificationResponse, NotificationUpdate
from app.services.notification_service import NotificationService
from app.api.dependencies.auth import get_current_user
from app.api.dependencies.uow import get_uow
from app.core.uow import UnitOfWork
from app.models.user import User

router = APIRouter()

@router.get("", response_model=List[NotificationResponse])
async def get_notifications(
    current_user: User = Depends(get_current_user),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Get all notifications for the current user."""
    return await NotificationService.get_notifications(uow, current_user)

@router.patch("/read-all", status_code=status.HTTP_204_NO_CONTENT)
async def mark_all_as_read(
    current_user: User = Depends(get_current_user),
    uow: UnitOfWork = Depends(get_uow)
):
    """Mark all notifications as read."""
    async with uow:
        await NotificationService.mark_all_as_read(uow, current_user)
        await uow.commit()

@router.patch("/{id}/read", response_model=NotificationResponse)
async def mark_as_read(
    id: uuid.UUID,
    update_data: NotificationUpdate,
    current_user: User = Depends(get_current_user),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Mark a specific notification as read."""
    if update_data.read:
        async with uow:
            result = await NotificationService.mark_as_read(uow, id, current_user)
            await uow.commit()
            return result
    return await NotificationService.get_notifications(uow, current_user) # Edge case for false
