from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.repositories.base import BaseRepository
from app.models.ai import AIExplanation
import uuid

class AIExplanationRepository(BaseRepository[AIExplanation]):
    def __init__(self):
        super().__init__(AIExplanation)
        
    async def get_by_score_result(self, db: AsyncSession, score_result_id: uuid.UUID) -> Optional[AIExplanation]:
        result = await db.execute(select(AIExplanation).where(AIExplanation.score_result_id == score_result_id))
        return result.scalars().first()

ai_explanation_repo = AIExplanationRepository()
