"""
core/ws_manager.py — Production WebSocket Connection Manager with Redis Pub/Sub.

Architecture:
  - Local connections: in-process dict (fast, zero-copy for same-worker messages)
  - Cross-worker broadcast: Redis Pub/Sub channels (per-user and global)
  - Presence tracking: Redis keys with TTL
"""
import json
import asyncio
import logging
from typing import Dict, List, Optional
import uuid
import time

from fastapi import WebSocket
import redis.asyncio as aioredis

from app.core.config import settings

logger = logging.getLogger(__name__)

PRESENCE_TTL_SECONDS = 90  # Expect a ping every 30s-60s. After 90s, mark offline.

class ConnectionManager:
    """
    Production-grade WebSocket manager supporting horizontal scaling.
    """

    def __init__(self):
        # Local connections: {user_id: [WebSocket, ...]}
        self.active_connections: Dict[uuid.UUID, List[WebSocket]] = {}
        # Redis subscriptions: {user_id: asyncio.Task}
        self._subscriber_tasks: Dict[uuid.UUID, asyncio.Task] = {}
        # Shared Redis client for publishing and presence
        self._redis: aioredis.Redis = aioredis.from_url(
            settings.REDIS_URI,
            decode_responses=True,
            max_connections=50,
        )
        # Global broadcast subscriber task
        self._global_subscriber_task: Optional[asyncio.Task] = None

    async def startup(self):
        """Initialize global subscriptions on worker startup."""
        if not self._global_subscriber_task:
            self._global_subscriber_task = asyncio.create_task(self._subscribe_global())

    async def shutdown(self):
        """Cleanup on worker shutdown."""
        if self._global_subscriber_task:
            self._global_subscriber_task.cancel()
        for task in self._subscriber_tasks.values():
            task.cancel()
        await self._redis.close()

    def _user_channel(self, user_id: uuid.UUID) -> str:
        return f"ws:channel:user:{user_id}"

    def _presence_key(self, user_id: uuid.UUID) -> str:
        return f"ws:presence:user:{user_id}"
        
    def _global_channel(self) -> str:
        return "ws:channel:global"

    async def connect(self, websocket: WebSocket, user_id: uuid.UUID) -> None:
        """Accept connection, track locally, set presence, and subscribe to Pub/Sub."""
        await websocket.accept()

        if user_id not in self.active_connections:
            self.active_connections[user_id] = []
            # Start Redis Pub/Sub subscriber for this user
            task = asyncio.create_task(self._subscribe_user(user_id))
            self._subscriber_tasks[user_id] = task

        self.active_connections[user_id].append(websocket)
        
        # Mark presence
        await self.mark_presence(user_id)
        
        logger.info("WS: user %s connected (%d local connections)", user_id, len(self.active_connections[user_id]))

    async def disconnect(self, websocket: WebSocket, user_id: uuid.UUID) -> None:
        """Remove local connection, clean up presence and subscription if it's the last one."""
        if user_id in self.active_connections:
            conns = self.active_connections[user_id]
            if websocket in conns:
                conns.remove(websocket)

            if not conns:
                # No more local connections — cancel the subscriber task
                del self.active_connections[user_id]
                task = self._subscriber_tasks.pop(user_id, None)
                if task:
                    task.cancel()
                
                # Check if user is connected to ANY other worker (if their presence is still valid)
                # We'll just let the TTL expire if they are completely offline. 
                # Alternatively, we could delete the presence key, but reconnecting quickly might flap.
                # Letting TTL handle it is safer for quick reconnects.

        logger.info("WS: user %s disconnected", user_id)

    async def mark_presence(self, user_id: uuid.UUID) -> None:
        """Renew the TTL of the user's online status in Redis."""
        await self._redis.setex(self._presence_key(user_id), PRESENCE_TTL_SECONDS, str(time.time()))

    async def check_presence(self, user_id: uuid.UUID) -> bool:
        """Check globally if a user is online."""
        return await self._redis.exists(self._presence_key(user_id)) > 0

    async def send_personal_message(self, message: dict, user_id: uuid.UUID) -> None:
        """Send a message to all connections of a specific user (same worker)."""
        if user_id in self.active_connections:
            dead_sockets = []
            for ws in self.active_connections[user_id]:
                try:
                    await ws.send_json(message)
                except Exception:
                    dead_sockets.append(ws)
            for ws in dead_sockets:
                await self.disconnect(ws, user_id)

    async def publish_to_user(self, message: dict, user_id: uuid.UUID) -> None:
        """
        Publish a message to a user across ALL worker processes via Redis Pub/Sub.
        Use this from Celery tasks or any background process.
        """
        await self._redis.publish(self._user_channel(user_id), json.dumps(message))

    async def publish_global(self, message: dict) -> None:
        """Broadcast to all connected users globally across all workers."""
        await self._redis.publish(self._global_channel(), json.dumps(message))

    async def _subscribe_user(self, user_id: uuid.UUID) -> None:
        """Background task: subscribe to user-specific Redis channel."""
        pubsub = self._redis.pubsub()
        channel = self._user_channel(user_id)
        await pubsub.subscribe(channel)
        
        try:
            async for message in pubsub.listen():
                if message["type"] == "message":
                    try:
                        data = json.loads(message["data"])
                        await self.send_personal_message(data, user_id)
                    except (json.JSONDecodeError, Exception) as e:
                        logger.error("WS: error forwarding user Redis message: %s", e)
        except asyncio.CancelledError:
            pass
        finally:
            await pubsub.unsubscribe(channel)
            await pubsub.close()

    async def _subscribe_global(self) -> None:
        """Background task: subscribe to global broadcast Redis channel."""
        pubsub = self._redis.pubsub()
        channel = self._global_channel()
        await pubsub.subscribe(channel)
        
        try:
            async for message in pubsub.listen():
                if message["type"] == "message":
                    try:
                        data = json.loads(message["data"])
                        # Send to every local connection
                        for user_id in list(self.active_connections.keys()):
                            await self.send_personal_message(data, user_id)
                    except (json.JSONDecodeError, Exception) as e:
                        logger.error("WS: error forwarding global Redis message: %s", e)
        except asyncio.CancelledError:
            pass
        finally:
            await pubsub.unsubscribe(channel)
            await pubsub.close()


# Module-level singleton
ws_manager = ConnectionManager()
