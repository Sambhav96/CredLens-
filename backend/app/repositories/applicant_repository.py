from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.repositories.base import BaseRepository
from app.models.applicant import ApplicantProfile
import uuid

class ApplicantProfileRepository(BaseRepository[ApplicantProfile]):
    def __init__(self):
        super().__init__(ApplicantProfile)
        
    async def get_by_user_id(self, db: AsyncSession, user_id: uuid.UUID) -> Optional[ApplicantProfile]:
        result = await db.execute(
            select(ApplicantProfile)
            .where(ApplicantProfile.user_id == user_id, ApplicantProfile.is_deleted == False)
        )
        return result.scalars().first()
        
    def get_query_by_organization(self, organization_id: uuid.UUID):
        return select(ApplicantProfile).where(
            ApplicantProfile.organization_id == organization_id,
            ApplicantProfile.is_deleted == False
        )

applicant_repo = ApplicantProfileRepository()
