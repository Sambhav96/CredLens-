from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from app.repositories.base import BaseRepository
from app.models.organization import Organization, OfficerProfile, Invitation
import uuid

class OrganizationRepository(BaseRepository[Organization]):
    def __init__(self):
        super().__init__(Organization)

    async def get_by_domain(self, db: AsyncSession, domain: str) -> Optional[Organization]:
        result = await db.execute(select(Organization).where(Organization.domain == domain))
        return result.scalars().first()

class OfficerProfileRepository(BaseRepository[OfficerProfile]):
    def __init__(self):
        super().__init__(OfficerProfile)

    async def get_officers_by_org(self, db: AsyncSession, org_id: uuid.UUID) -> List[OfficerProfile]:
        result = await db.execute(select(OfficerProfile).where(OfficerProfile.organization_id == org_id))
        return list(result.scalars().all())

    async def get_by_user_id(self, db: AsyncSession, user_id: uuid.UUID) -> Optional[OfficerProfile]:
        result = await db.execute(select(OfficerProfile).where(OfficerProfile.user_id == user_id))
        return result.scalars().first()

class InvitationRepository(BaseRepository[Invitation]):
    def __init__(self):
        super().__init__(Invitation)
        
    async def get_by_token(self, db: AsyncSession, token: str) -> Optional[Invitation]:
        result = await db.execute(select(Invitation).where(Invitation.token == token))
        return result.scalars().first()
        
    async def get_pending_by_org(self, db: AsyncSession, org_id: uuid.UUID) -> List[Invitation]:
        result = await db.execute(
            select(Invitation).where(
                Invitation.organization_id == org_id,
                Invitation.status == "pending"
            )
        )
        return list(result.scalars().all())

organization_repo = OrganizationRepository()
officer_repo = OfficerProfileRepository()
invitation_repo = InvitationRepository()
