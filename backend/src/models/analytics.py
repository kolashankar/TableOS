from sqlalchemy import Column, String, ForeignKey, JSON, DateTime
from sqlalchemy.orm import relationship
from ..config.database import Base
from .base import IDMixin
from sqlalchemy.sql import func

class AnalyticsEvent(Base, IDMixin):
    __tablename__ = "analytics_events"
    
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    event = Column(String, nullable=False)  # page_view | item_view | add_to_cart | order_placed
    session_id = Column(String)
    user_id = Column(String)
    data = Column(JSON)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    
    # Relationships
    tenant = relationship("Tenant", back_populates="analytics")