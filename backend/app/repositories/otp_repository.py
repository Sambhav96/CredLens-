from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.repositories.base import BaseRepository
from app.models.user import OTPVerification, OTPPurpose

class OTPRepository(BaseRepository[OTPVerification]):
    def __init__(self):
        super().__init__(OTPVerification)

    async def get_by_email_and_purpose(
        self, db: AsyncSession, email: str, purpose: OTPPurpose
    ) -> Optional[OTPVerification]:
        result = await db.execute(
            select(OTPVerification).where(
                OTPVerification.email == email,
                OTPVerification.purpose == purpose
            )
        )
        return result.scalars().first()
