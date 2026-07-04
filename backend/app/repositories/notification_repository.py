from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from app.repositories.base import BaseRepository
from app.models.notification import Notification
import uuid
from datetime import datetime

class NotificationRepository(BaseRepository[Notification]):
    def __init__(self):
        super().__init__(Notification)
        
    async def get_by_user(self, db: AsyncSession, user_id: uuid.UUID) -> List[Notification]:
        result = await db.execute(
            select(Notification)
            .where(Notification.user_id == user_id)
            .order_by(Notification.created_at.desc())
        )
        return list(result.scalars().all())

    async def mark_all_read(self, db: AsyncSession, user_id: uuid.UUID):
        await db.execute(
            update(Notification)
            .where(Notification.user_id == user_id, Notification.read_at.is_(None))
            .values(read_at=datetime.utcnow())
        )
        await db.commit()

notification_repo = NotificationRepository()
