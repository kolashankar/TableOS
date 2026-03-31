from sqlalchemy import Column, String, Integer, Boolean, Float, ForeignKey
from sqlalchemy.orm import relationship
from ..config.database import Base
from .base import TimestampMixin, IDMixin

class DiningTable(Base, IDMixin, TimestampMixin):
    __tablename__ = "dining_tables"
    
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)  # "Table 1"
    section = Column(String)  # "Indoor", "Outdoor"
    capacity = Column(Integer, default=4, nullable=False)
    qr_token = Column(String, unique=True, nullable=False)
    qr_code_url = Column(String)
    is_active = Column(Boolean, default=True, nullable=False)
    pos_x = Column(Float)  # floor plan position
    pos_y = Column(Float)
    
    # Relationships
    tenant = relationship("Tenant", back_populates="tables")
    orders = relationship("Order", back_populates="table")