import redis.asyncio as redis
from app.core.config import settings

# Global async Redis client with explicit pool configuration
# max_connections=50: supports 50 concurrent async Redis operations per worker
# socket_timeout=5: fail fast if Redis is unresponsive (prevent connection pileup)
# socket_connect_timeout=3: fail fast on initial connection
redis_client = redis.from_url(
    settings.REDIS_URI,
    decode_responses=True,
    max_connections=50,
    socket_timeout=5,
    socket_connect_timeout=3,
)
