import uuid
from datetime import datetime, timezone

from app.schemas.notification import NotificationResponse
from app.models.user import User
from app.core.uow import UnitOfWork
from app.core.exceptions import NotFoundException

class NotificationService:
    @staticmethod
    async def get_notifications(uow: UnitOfWork, current_user: User) -> list[NotificationResponse]:
        return await uow.notifications.get_by_user(uow.db, current_user.id)

    @staticmethod
    async def mark_as_read(uow: UnitOfWork, notification_id: uuid.UUID, current_user: User) -> NotificationResponse:
        notification = await uow.notifications.get(uow.db, notification_id)
        if not notification or notification.user_id != current_user.id:
            raise NotFoundException("Notification not found")
            
        notification = await uow.notifications.update(uow.db, notification, {"read_at": datetime.now(timezone.utc)})
        return notification

    @staticmethod
    async def mark_all_as_read(uow: UnitOfWork, current_user: User):
        await uow.notifications.mark_all_read(uow.db, current_user.id)
