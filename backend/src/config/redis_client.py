import redis.asyncio as redis
from .settings import settings
import logging

logger = logging.getLogger(__name__)

class RedisClient:
    def __init__(self):
        self.client = None
    
    async def connect(self):
        try:
            self.client = await redis.from_url(
                settings.redis_url,
                encoding="utf-8",
                decode_responses=True
            )
            await self.client.ping()
            logger.info("✅ Redis connected successfully")
        except Exception as e:
            logger.warning(f"⚠️ Redis connection failed (using mock): {e}")
            self.client = None
    
    async def close(self):
        if self.client:
            await self.client.close()
    
    async def get(self, key: str):
        if not self.client:
            return None
        try:
            return await self.client.get(key)
        except Exception as e:
            logger.error(f"Redis GET error: {e}")
            return None
    
    async def set(self, key: str, value: str, ex: int = None):
        if not self.client:
            return False
        try:
            return await self.client.set(key, value, ex=ex)
        except Exception as e:
            logger.error(f"Redis SET error: {e}")
            return False
    
    async def delete(self, key: str):
        if not self.client:
            return False
        try:
            return await self.client.delete(key)
        except Exception as e:
            logger.error(f"Redis DELETE error: {e}")
            return False

redis_client = RedisClient()