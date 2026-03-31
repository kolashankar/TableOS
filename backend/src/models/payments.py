from sqlalchemy import Column, String, Integer, Boolean, Float, ForeignKey, DateTime, Text, JSON, Enum as SQLEnum
from sqlalchemy.orm import relationship
from ..config.database import Base
from .base import TimestampMixin, IDMixin
from .orders import PaymentStatus
from sqlalchemy.dialects.postgresql import ARRAY as PG_ARRAY

class Payment(Base, IDMixin, TimestampMixin):
    __tablename__ = "payments"
    
    tenant_id = Column(String, nullable=False)
    order_id = Column(String, ForeignKey("orders.id"), unique=True, nullable=False)
    gateway = Column(String, nullable=False)  # razorpay | stripe | cash
    gateway_order_id = Column(String)
    gateway_payment_id = Column(String)
    gateway_signature = Column(String)
    amount = Column(Integer, nullable=False)  # paise
    currency = Column(String, default="INR", nullable=False)
    status = Column(SQLEnum(PaymentStatus), default=PaymentStatus.PENDING, nullable=False)
    refund_id = Column(String)
    refund_amount = Column(Integer)
    refund_reason = Column(Text)
    payment_metadata = Column(JSON)
    
    # Relationships
    order = relationship("Order", back_populates="payment")

class BankAccount(Base, IDMixin, TimestampMixin):
    __tablename__ = "bank_accounts"
    
    tenant_id = Column(String, ForeignKey("tenants.id"), unique=True, nullable=False)
    account_name = Column(String, nullable=False)
    account_number = Column(String, nullable=False)  # encrypted
    ifsc = Column(String, nullable=False)
    bank_name = Column(String, nullable=False)
    branch_name = Column(String)
    is_verified = Column(Boolean, default=False, nullable=False)
    
    # Relationships
    tenant = relationship("Tenant", back_populates="bank_account")

class Coupon(Base, IDMixin, TimestampMixin):
    __tablename__ = "coupons"
    
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    code = Column(String, nullable=False)
    type = Column(String, nullable=False)  # percentage | flat | free_delivery | bogo
    value = Column(Float, nullable=False)
    min_order_amount = Column(Integer, default=0, nullable=False)
    max_discount = Column(Integer)  # cap for percentage coupons
    usage_limit = Column(Integer)
    usage_count = Column(Integer, default=0, nullable=False)
    per_user_limit = Column(Integer, default=1, nullable=False)
    valid_from = Column(DateTime(timezone=True), nullable=False)
    valid_to = Column(DateTime(timezone=True), nullable=False)
    applicable_modes = Column(PG_ARRAY(String), default=lambda: ["dine_in", "takeout", "delivery"])
    is_active = Column(Boolean, default=True, nullable=False)
    
    # Relationships
    tenant = relationship("Tenant", back_populates="coupons")