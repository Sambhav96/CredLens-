from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.repositories.base import BaseRepository
from app.models.scoring import ScoreResult, ScoreHistory, FeatureBreakdown
import uuid

class ScoreResultRepository(BaseRepository[ScoreResult]):
    def __init__(self):
        super().__init__(ScoreResult)
        
    async def create(self, db: AsyncSession, obj_in: dict) -> ScoreResult:
        if "organization_id" not in obj_in and "applicant_id" in obj_in:
            from app.models.applicant import ApplicantProfile
            ap = await db.execute(select(ApplicantProfile).where(ApplicantProfile.id == obj_in["applicant_id"]))
            profile = ap.scalars().first()
            if profile:
                obj_in["organization_id"] = profile.organization_id
        return await super().create(db, obj_in)
        
    async def get_by_applicant(self, db: AsyncSession, applicant_id: uuid.UUID) -> Optional[ScoreResult]:
        result = await db.execute(
            select(ScoreResult)
            .where(ScoreResult.applicant_id == applicant_id)
            .options(selectinload(ScoreResult.feature_breakdown))
        )
        return result.scalars().first()

class ScoreHistoryRepository(BaseRepository[ScoreHistory]):
    def __init__(self):
        super().__init__(ScoreHistory)
        
    async def get_by_score_result(self, db: AsyncSession, score_result_id: uuid.UUID) -> List[ScoreHistory]:
        result = await db.execute(
            select(ScoreHistory)
            .where(ScoreHistory.score_result_id == score_result_id)
            .order_by(ScoreHistory.created_at.desc())
        )
        return list(result.scalars().all())

    def get_query_by_score_result(self, score_result_id: uuid.UUID):
        return select(ScoreHistory).where(
            ScoreHistory.score_result_id == score_result_id
        ).order_by(ScoreHistory.created_at.desc())

score_result_repo = ScoreResultRepository()
score_history_repo = ScoreHistoryRepository()
