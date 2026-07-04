from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.repositories.base import BaseRepository
from app.models.chat import ChatSession, ChatMessage
import uuid

class ChatSessionRepository(BaseRepository[ChatSession]):
    def __init__(self):
        super().__init__(ChatSession)
        
    async def get_with_messages(self, db: AsyncSession, session_id: uuid.UUID) -> Optional[ChatSession]:
        result = await db.execute(
            select(ChatSession)
            .where(ChatSession.id == session_id)
            .options(selectinload(ChatSession.messages))
        )
        return result.scalars().first()
        
    async def list_by_applicant(self, db: AsyncSession, applicant_id: uuid.UUID) -> List[ChatSession]:
        result = await db.execute(
            select(ChatSession)
            .where(ChatSession.applicant_id == applicant_id)
            .order_by(ChatSession.created_at.desc())
        )
        return list(result.scalars().all())

    def get_query_by_applicant(self, applicant_id: uuid.UUID):
        return select(ChatSession).where(
            ChatSession.applicant_id == applicant_id
        ).order_by(ChatSession.created_at.desc())

class ChatMessageRepository(BaseRepository[ChatMessage]):
    def __init__(self):
        super().__init__(ChatMessage)
        
    async def find_similar_messages(self, db: AsyncSession, embedding: List[float], limit: int = 5, session_id: Optional[uuid.UUID] = None) -> List[ChatMessage]:
        query = select(ChatMessage).order_by(ChatMessage.embedding.cosine_distance(embedding))
        
        if session_id:
            query = query.where(ChatMessage.session_id == session_id)
            
        result = await db.execute(query.limit(limit))
        return list(result.scalars().all())

    def get_query_by_session(self, session_id: uuid.UUID):
        return select(ChatMessage).where(
            ChatMessage.session_id == session_id
        ).order_by(ChatMessage.created_at.asc())

chat_session_repo = ChatSessionRepository()
chat_message_repo = ChatMessageRepository()
