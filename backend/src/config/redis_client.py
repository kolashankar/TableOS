class MockRedis:
    """Mock Redis client for when Redis is not available"""
    async def connect(self):
        pass
    async def close(self):
        pass
    async def get(self, key):
        return None
    async def set(self, key, value, ex=None):
        pass

redis_client = MockRedis()
