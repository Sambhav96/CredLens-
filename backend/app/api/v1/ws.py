from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends
import uuid
import json
from typing import Optional

from app.core.ws_manager import ws_manager
from app.api.dependencies.auth import get_current_user
from app.models.user import User
from jose import jwt, JWTError
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

# In a real app we'd validate a token passed in query string or headers for WS
# For this scaffold, we accept the connection and expect the first message to be an auth token

@router.websocket("/chat/sessions/{session_id}")
async def chat_websocket(websocket: WebSocket, session_id: uuid.UUID, token: Optional[str] = None):
    """
    WebSocket endpoint for real-time RAG chat streaming.
    Receives prompt, calls Anthropic Claude API, streams back tokens.
    """
    if not token:
        await websocket.close(code=1008)
        return
        
    try:
        payload = jwt.decode(token, settings.SECRET_KEY.get_secret_value(), algorithms=[settings.ALGORITHM])
        user_id_str = payload.get("sub")
        if not user_id_str:
            await websocket.close(code=1008)
            return
        user_id = uuid.UUID(user_id_str)
    except (JWTError, ValueError):
        await websocket.close(code=1008)
        return
        
    await ws_manager.connect(websocket, user_id)
    try:
        from app.services.chat_service import ChatService
        from app.schemas.chat import ChatMessageCreate
        from app.core.uow import UnitOfWork
        from app.core.database import AsyncSessionLocal
        
        while True:
            data_str = await websocket.receive_text()
            
            # Handle heartbeat
            try:
                data = json.loads(data_str)
                if data.get("type") == "ping":
                    await websocket.send_json({"type": "pong"})
                    await ws_manager.mark_presence(user_id)
                    continue
            except json.JSONDecodeError:
                pass
            
            # Fetch the user to pass to the service
            async with AsyncSessionLocal() as db:
                from app.repositories.user_repository import userRepository
                current_user = await userRepository.get(db, user_id)
                if not current_user:
                    break

                uow = UnitOfWork(db)
                # Assume standard message if not JSON ping
                content = data_str
                try:
                    data = json.loads(data_str)
                    if "content" in data:
                        content = data["content"]
                except json.JSONDecodeError:
                    pass
                
                msg_in = ChatMessageCreate(content=content)
                
                try:
                    async for chunk in ChatService.send_message_stream(uow, session_id, msg_in, current_user):
                        await ws_manager.send_personal_message({"type": "chunk", "content": chunk}, user_id)
                    await ws_manager.send_personal_message({"type": "done"}, user_id)
                    
                    # Commit the changes (saved messages) to the database
                    await uow.commit()
                except Exception as e:
                    await uow.rollback()
                    logger.error("Chat error: %s", str(e))
                    await ws_manager.send_personal_message({"type": "error", "content": "Internal server error"}, user_id)
                    
    except WebSocketDisconnect:
        await ws_manager.disconnect(websocket, user_id)

@router.websocket("/notifications/{user_id}")
async def notifications_websocket(websocket: WebSocket, user_id: uuid.UUID, token: Optional[str] = None):
    """
    WebSocket endpoint for real-time notifications (e.g., scoring completed).
    """
    if not token:
        await websocket.close(code=1008)
        return
        
    try:
        payload = jwt.decode(token, settings.SECRET_KEY.get_secret_value(), algorithms=[settings.ALGORITHM])
        token_user_id_str = payload.get("sub")
        if not token_user_id_str or str(user_id) != token_user_id_str:
            await websocket.close(code=1008)
            return
    except (JWTError, ValueError):
        await websocket.close(code=1008)
        return
        
    await ws_manager.connect(websocket, user_id)
    try:
        while True:
            # Handle heartbeat
            data_str = await websocket.receive_text()
            try:
                data = json.loads(data_str)
                if data.get("type") == "ping":
                    await websocket.send_json({"type": "pong"})
                    await ws_manager.mark_presence(user_id)
            except json.JSONDecodeError:
                pass
    except WebSocketDisconnect:
        await ws_manager.disconnect(websocket, user_id)
