from sqlalchemy import Column, String, DateTime, Boolean, Enum as SQLEnum, ForeignKey
from sqlalchemy.orm import relationship
from ..config.database import Base
from .base import TimestampMixin, IDMixin, generate_id
import enum

class Role(str, enum.Enum):
    SUPER_ADMIN = "SUPER_ADMIN"
    ADMIN = "ADMIN"
    MANAGER = "MANAGER"
    WAITER = "WAITER"
    KITCHEN = "KITCHEN"
    DELIVERY = "DELIVERY"
    CUSTOMER = "CUSTOMER"

class User(Base, IDMixin, TimestampMixin):
    __tablename__ = "users"
    
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=True)
    email = Column(String, nullable=False)
    phone = Column(String)
    password_hash = Column(String)
    name = Column(String, nullable=False)
    avatar_url = Column(String)
    role = Column(SQLEnum(Role), default=Role.CUSTOMER, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    otp = Column(String)
    otp_expires_at = Column(DateTime(timezone=True))
    last_login_at = Column(DateTime(timezone=True))
    
    # Relationships
    tenant = relationship("Tenant", back_populates="users")
    sessions = relationship("Session", back_populates="user", cascade="all, delete-orphan")
    orders = relationship("Order", back_populates="customer")
    addresses = relationship("Address", back_populates="user", cascade="all, delete-orphan")
    reviews = relationship("Review", back_populates="user")
    staff_profile = relationship("Staff", back_populates="user", uselist=False)
    delivery_profile = relationship("DeliveryAgent", back_populates="user", uselist=False)
    loyalty_account = relationship("LoyaltyAccount", back_populates="user", uselist=False)

class Session(Base, IDMixin, TimestampMixin):
    __tablename__ = "sessions"
    
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    refresh_token = Column(String, unique=True, nullable=False)
    device_info = Column(String)
    ip_address = Column(String)
    expires_at = Column(DateTime(timezone=True), nullable=False)
    
    # Relationships
    user = relationship("User", back_populates="sessions")