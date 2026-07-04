import uuid
import secrets
from datetime import datetime, timedelta, timezone
from app.core.config import settings
from app.core.uow import UnitOfWork

class TokenService:
    @staticmethod
    async def create_refresh_token(uow: UnitOfWork, user_id: uuid.UUID) -> str:
        token = secrets.token_urlsafe(32)
        expires_at = datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
        
        await uow.refresh_tokens.create(uow.db, {
            "user_id": user_id,
            "token": token,
            "expires_at": expires_at,
            "revoked": False
        })
        return token

    @staticmethod
    async def create_session(uow: UnitOfWork, user_id: uuid.UUID, user_agent: str, ip_address: str):
        expires_at = datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
        await uow.sessions.create(uow.db, {
            "user_id": user_id,
            "user_agent": user_agent,
            "ip_address": ip_address,
            "expires_at": expires_at
        })
