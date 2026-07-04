from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.repositories.base import BaseRepository
from app.models.officer import OfficerAction, SavedFilter
import uuid

class OfficerActionRepository(BaseRepository[OfficerAction]):
    def __init__(self):
        super().__init__(OfficerAction)
        
    async def create(self, db: AsyncSession, obj_in: dict) -> OfficerAction:
        if "organization_id" not in obj_in and "applicant_id" in obj_in:
            from app.models.applicant import ApplicantProfile
            ap = await db.execute(select(ApplicantProfile).where(ApplicantProfile.id == obj_in["applicant_id"]))
            profile = ap.scalars().first()
            if profile:
                obj_in["organization_id"] = profile.organization_id
        return await super().create(db, obj_in)
        
    async def get_by_applicant(self, db: AsyncSession, applicant_id: uuid.UUID) -> List[OfficerAction]:
        result = await db.execute(
            select(OfficerAction)
            .where(OfficerAction.applicant_id == applicant_id)
            .order_by(OfficerAction.created_at.desc())
        )
        return list(result.scalars().all())

class SavedFilterRepository(BaseRepository[SavedFilter]):
    def __init__(self):
        super().__init__(SavedFilter)
        
    async def get_by_officer(self, db: AsyncSession, officer_id: uuid.UUID) -> List[SavedFilter]:
        result = await db.execute(
            select(SavedFilter)
            .where(SavedFilter.officer_id == officer_id)
            .order_by(SavedFilter.created_at.desc())
        )
        return list(result.scalars().all())

officer_action_repo = OfficerActionRepository()
saved_filter_repo = SavedFilterRepository()
