"""Database initialization script"""
import asyncio
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from src.config.database import engine, Base
from src.models import *  # Import all models
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def init_db():
    """Create all tables"""
    async with engine.begin() as conn:
        logger.info("🛠️  Creating all database tables...")
        await conn.run_sync(Base.metadata.create_all)
        logger.info("✅ Database tables created successfully!")

if __name__ == "__main__":
    asyncio.run(init_db())