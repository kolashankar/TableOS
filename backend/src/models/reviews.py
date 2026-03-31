from sqlalchemy import Column, String, Integer, ForeignKey, Text, Boolean, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import ARRAY as PG_ARRAY
from ..config.database import Base
from .base import TimestampMixin, IDMixin

class Review(Base, IDMixin, TimestampMixin):
    __tablename__ = "reviews"
    
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    order_id = Column(String, ForeignKey("orders.id"), unique=True)
    menu_item_id = Column(String, ForeignKey("menu_items.id"))
    overall_rating = Column(Integer, nullable=False)  # 1-5
    food_rating = Column(Integer)
    service_rating = Column(Integer)
    delivery_rating = Column(Integer)
    comment = Column(Text)
    images = Column(PG_ARRAY(String), default=list)
    ai_sentiment = Column(String)  # positive | negative | neutral
    admin_reply = Column(Text)
    is_published = Column(Boolean, default=True, nullable=False)
    
    # Relationships
    tenant = relationship("Tenant", back_populates="reviews")
    user = relationship("User", back_populates="reviews")
    order = relationship("Order", back_populates="review")
    menu_item = relationship("MenuItem", back_populates="reviews")