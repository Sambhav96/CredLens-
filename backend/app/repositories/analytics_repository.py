from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Optional, List
import uuid
from app.repositories.base import BaseRepository
from app.models.analytics import AnalyticsSnapshot

class AnalyticsSnapshotRepository(BaseRepository[AnalyticsSnapshot]):
    def __init__(self):
        super().__init__(AnalyticsSnapshot)
        
    async def get_latest_for_org(self, db: AsyncSession, org_id: Optional[uuid.UUID] = None) -> Optional[AnalyticsSnapshot]:
        stmt = select(AnalyticsSnapshot).where(AnalyticsSnapshot.organization_id == org_id).order_by(AnalyticsSnapshot.generated_at.desc()).limit(1)
        result = await db.execute(stmt)
        return result.scalar_one_or_none()
        
analytics_repo = AnalyticsSnapshotRepository()
