from sqlalchemy import Column, String, ForeignKey, Text, Boolean, DateTime, JSON
from sqlalchemy.orm import relationship
from ..config.database import Base
from .base import IDMixin
from sqlalchemy.sql import func

class Notification(Base, IDMixin):
    __tablename__ = "notifications"
    
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(String)
    type = Column(String, nullable=False)  # order_update | promotion | loyalty | system
    channel = Column(String, nullable=False)  # push | sms | email | whatsapp
    title = Column(String, nullable=False)
    body = Column(Text, nullable=False)
    data = Column(JSON)
    is_read = Column(Boolean, default=False, nullable=False)
    sent_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    
    # Relationships
    tenant = relationship("Tenant", back_populates="notifications")