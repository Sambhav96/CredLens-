from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.repositories.base import BaseRepository
from app.models.feature import FeatureSnapshot
import uuid

class FeatureSnapshotRepository(BaseRepository[FeatureSnapshot]):
    def __init__(self):
        super().__init__(FeatureSnapshot)
        
    async def get_latest_by_applicant(self, db: AsyncSession, applicant_id: uuid.UUID) -> Optional[FeatureSnapshot]:
        result = await db.execute(
            select(FeatureSnapshot)
            .where(FeatureSnapshot.applicant_id == applicant_id)
            .order_by(FeatureSnapshot.created_at.desc())
            .limit(1)
        )
        return result.scalars().first()

feature_snapshot_repo = FeatureSnapshotRepository()
