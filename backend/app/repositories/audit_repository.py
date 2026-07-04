from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List, Optional
import uuid
from app.repositories.base import BaseRepository
from app.models.user import AuditLog

class AuditRepository(BaseRepository[AuditLog]):
    def __init__(self):
        super().__init__(AuditLog)
        
    async def get_timeline_for_entity(self, db: AsyncSession, entity: str, entity_id: str) -> List[AuditLog]:
        stmt = select(AuditLog).where(
            AuditLog.entity == entity,
            AuditLog.entity_id == entity_id
        ).order_by(AuditLog.created_at.desc())
        result = await db.execute(stmt)
        return list(result.scalars().all())

audit_repo = AuditRepository()
