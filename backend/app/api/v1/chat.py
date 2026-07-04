from fastapi import APIRouter, Depends, status
from typing import Any, List
import uuid

from app.schemas.chat import ChatSessionResponse, ChatMessageResponse, ChatMessageCreate
from fastapi_pagination import Page
from app.services.chat_service import ChatService
from app.api.dependencies.auth import get_current_user
from app.core.exceptions import ForbiddenException
from app.api.dependencies.uow import get_uow
from app.core.uow import UnitOfWork
from app.models.user import User

router = APIRouter()

@router.post("/sessions", response_model=ChatSessionResponse, status_code=status.HTTP_201_CREATED)
async def create_session(
    applicant_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Create a new chat session for an applicant."""
    if current_user.role.value not in ["admin", "officer"] and current_user.id != applicant_id:
        raise ForbiddenException("Not authorized")
    async with uow:
        result = await ChatService.create_session(uow, applicant_id, current_user)
        await uow.commit()
        return result

@router.get("/sessions", response_model=Page[ChatSessionResponse])
async def list_sessions(
    applicant_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """List chat sessions for an applicant."""
    if current_user.role.value not in ["admin", "officer"] and current_user.id != applicant_id:
        raise ForbiddenException("Not authorized")
    return await ChatService.list_sessions(uow, applicant_id)

@router.post("/sessions/{id}/messages", response_model=ChatMessageResponse)
async def send_message(
    id: uuid.UUID,
    msg_in: ChatMessageCreate,
    current_user: User = Depends(get_current_user),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Send a message to a chat session and get a response."""
    async with uow:
        result = await ChatService.send_message(uow, id, msg_in, current_user)
        await uow.commit()
        return result

@router.get("/sessions/{id}/messages", response_model=Page[ChatMessageResponse])
async def get_messages(
    id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Get all messages in a chat session."""
    return await ChatService.get_messages(uow, id, current_user)
