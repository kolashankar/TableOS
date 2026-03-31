from sqlalchemy import Column, String, DateTime, Boolean
from sqlalchemy.sql import func
import uuid

def generate_id():
    return str(uuid.uuid4())

class TimestampMixin:
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

class IDMixin:
    id = Column(String, primary_key=True, default=generate_id)