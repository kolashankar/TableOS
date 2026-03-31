from sqlalchemy import Column, String, Integer, Float, ForeignKey, DateTime, Text, Boolean, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import ARRAY as PG_ARRAY
from ..config.database import Base
from .base import TimestampMixin, IDMixin

class Customer(Base, IDMixin, TimestampMixin):
    __tablename__ = "customers"
    
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(String, nullable=False)
    total_orders = Column(Integer, default=0, nullable=False)
    total_spent = Column(Integer, default=0, nullable=False)  # paise
    avg_order_value = Column(Integer, default=0, nullable=False)
    last_order_at = Column(DateTime(timezone=True))
    tags = Column(PG_ARRAY(String), default=list)
    notes = Column(Text)
    birthday = Column(DateTime(timezone=True))
    
    # Relationships
    tenant = relationship("Tenant", back_populates="customers")

class Address(Base, IDMixin, TimestampMixin):
    __tablename__ = "addresses"
    
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    tenant_id = Column(String)
    label = Column(String, default="Home", nullable=False)
    address_line1 = Column(String, nullable=False)
    address_line2 = Column(String)
    landmark = Column(String)
    city = Column(String, nullable=False)
    state = Column(String, nullable=False)
    pincode = Column(String, nullable=False)
    lat = Column(Float)
    lng = Column(Float)
    is_default = Column(Boolean, default=False, nullable=False)
    
    # Relationships
    user = relationship("User", back_populates="addresses")

class LoyaltyAccount(Base, IDMixin, TimestampMixin):
    __tablename__ = "loyalty_accounts"
    
    user_id = Column(String, ForeignKey("users.id"), unique=True, nullable=False)
    tenant_id = Column(String, nullable=False)
    points = Column(Integer, default=0, nullable=False)
    lifetime_points = Column(Integer, default=0, nullable=False)
    tier = Column(String, default="bronze", nullable=False)
    
    # Relationships
    user = relationship("User", back_populates="loyalty_account")
    transactions = relationship("LoyaltyTransaction", back_populates="account", cascade="all, delete-orphan")

class LoyaltyTransaction(Base, IDMixin, TimestampMixin):
    __tablename__ = "loyalty_transactions"
    
    account_id = Column(String, ForeignKey("loyalty_accounts.id"), nullable=False)
    points = Column(Integer, nullable=False)  # positive = earned, negative = redeemed
    type = Column(String, nullable=False)  # earned | redeemed | expired | bonus
    order_id = Column(String)
    note = Column(Text)
    
    # Relationships
    account = relationship("LoyaltyAccount", back_populates="transactions")

class LoyaltyRule(Base, IDMixin, TimestampMixin):
    __tablename__ = "loyalty_rules"
    
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)
    type = Column(String, nullable=False)  # points_per_rupee | birthday_bonus | etc
    config = Column(JSON, nullable=False)  # rule-specific config
    is_active = Column(Boolean, default=True, nullable=False)
    
    # Relationships
    tenant = relationship("Tenant", back_populates="loyalty_rules")