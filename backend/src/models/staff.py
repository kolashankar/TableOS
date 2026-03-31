from sqlalchemy import Column, String, Boolean, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import ARRAY as PG_ARRAY
from ..config.database import Base
from .base import TimestampMixin, IDMixin

class Staff(Base, IDMixin, TimestampMixin):
    __tablename__ = "staff"
    
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(String, ForeignKey("users.id"), unique=True, nullable=False)
    pin = Column(String)  # 4-digit PIN
    is_available = Column(Boolean, default=True, nullable=False)
    assigned_tables = Column(PG_ARRAY(String), default=list)
    
    # Relationships
    tenant = relationship("Tenant", back_populates="staff")
    user = relationship("User", back_populates="staff_profile")

class DeliveryAgent(Base, IDMixin, TimestampMixin):
    __tablename__ = "delivery_agents"
    
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(String, ForeignKey("users.id"), unique=True, nullable=False)
    vehicle_type = Column(String, default="bike", nullable=False)
    is_available = Column(Boolean, default=False, nullable=False)
    is_online = Column(Boolean, default=False, nullable=False)
    current_lat = Column(Float)
    current_lng = Column(Float)
    last_seen_at = Column(DateTime(timezone=True))
    
    # Relationships
    tenant = relationship("Tenant", back_populates="delivery_agents")
    user = relationship("User", back_populates="delivery_profile")
    orders = relationship("Order", back_populates="delivery_agent")