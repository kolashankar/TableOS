from sqlalchemy import Column, String, Integer, Boolean, Float, JSON, Text, ForeignKey, Enum as SQLEnum, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import ARRAY as PG_ARRAY
from ..config.database import Base
from .base import TimestampMixin, IDMixin
import enum

class OrderType(str, enum.Enum):
    DINE_IN = "DINE_IN"
    TAKEOUT = "TAKEOUT"
    DELIVERY = "DELIVERY"

class OrderStatus(str, enum.Enum):
    PENDING = "PENDING"
    CONFIRMED = "CONFIRMED"
    PREPARING = "PREPARING"
    READY = "READY"
    OUT_FOR_DELIVERY = "OUT_FOR_DELIVERY"
    SERVED = "SERVED"
    DELIVERED = "DELIVERED"
    PICKED_UP = "PICKED_UP"
    CANCELLED = "CANCELLED"
    REFUNDED = "REFUNDED"

class PaymentStatus(str, enum.Enum):
    PENDING = "PENDING"
    PAID = "PAID"
    FAILED = "FAILED"
    REFUNDED = "REFUNDED"
    PARTIALLY_REFUNDED = "PARTIALLY_REFUNDED"

class Order(Base, IDMixin, TimestampMixin):
    __tablename__ = "orders"
    
    tenant_id = Column(String, ForeignKey("tenants.id"), nullable=False)
    order_number = Column(String, nullable=False)  # "ORD-0042"
    customer_id = Column(String, ForeignKey("users.id"))
    guest_name = Column(String)
    guest_phone = Column(String)
    
    # Order type
    type = Column(SQLEnum(OrderType), nullable=False)
    status = Column(SQLEnum(OrderStatus), default=OrderStatus.PENDING, nullable=False)
    
    # Dine-in
    table_id = Column(String, ForeignKey("dining_tables.id"))
    serve_otp = Column(String)
    serve_otp_expiry = Column(DateTime(timezone=True))
    assigned_waiter_id = Column(String)
    
    # Delivery
    delivery_address = Column(JSON)  # {line1, line2, city, pincode, lat, lng, label}
    delivery_agent_id = Column(String, ForeignKey("delivery_agents.id"))
    estimated_delivery_at = Column(DateTime(timezone=True))
    delivered_at = Column(DateTime(timezone=True))
    
    # Takeout
    pickup_token = Column(String)
    ready_at = Column(DateTime(timezone=True))
    picked_up_at = Column(DateTime(timezone=True))
    
    # Pricing
    subtotal = Column(Integer, nullable=False)  # paise
    discount_amount = Column(Integer, default=0, nullable=False)
    coupon_code = Column(String)
    tax_amount = Column(Integer, default=0, nullable=False)
    delivery_fee = Column(Integer, default=0, nullable=False)
    tip_amount = Column(Integer, default=0, nullable=False)
    total_amount = Column(Integer, nullable=False)  # paise
    
    # Payment
    payment_status = Column(SQLEnum(PaymentStatus), default=PaymentStatus.PENDING, nullable=False)
    payment_method = Column(String)
    payment_id = Column(String)
    gateway_order_id = Column(String)
    
    # Meta
    special_instructions = Column(Text)
    scheduled_for = Column(DateTime(timezone=True))
    kitchen_notes = Column(Text)
    source = Column(String, default="web", nullable=False)
    
    # Relationships
    tenant = relationship("Tenant", back_populates="orders")
    customer = relationship("User", back_populates="orders")
    table = relationship("DiningTable", back_populates="orders")
    delivery_agent = relationship("DeliveryAgent", back_populates="orders")
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")
    tracking = relationship("OrderTracking", back_populates="order", cascade="all, delete-orphan")
    status_history = relationship("OrderStatusHistory", back_populates="order", cascade="all, delete-orphan")
    payment = relationship("Payment", back_populates="order", uselist=False)
    review = relationship("Review", back_populates="order", uselist=False)

class OrderItem(Base, IDMixin):
    __tablename__ = "order_items"
    
    order_id = Column(String, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False)
    menu_item_id = Column(String, ForeignKey("menu_items.id"), nullable=False)
    variant_id = Column(String)
    name = Column(String, nullable=False)  # snapshot
    variant_name = Column(String)
    add_ons = Column(JSON)  # array of selected add-ons with prices
    unit_price = Column(Integer, nullable=False)  # paise
    quantity = Column(Integer, nullable=False)
    total_price = Column(Integer, nullable=False)  # paise
    notes = Column(Text)
    status = Column(String, default="pending", nullable=False)
    
    # Relationships
    order = relationship("Order", back_populates="items")
    menu_item = relationship("MenuItem", back_populates="order_items")

class OrderStatusHistory(Base, IDMixin, TimestampMixin):
    __tablename__ = "order_status_history"
    
    order_id = Column(String, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False)
    status = Column(String, nullable=False)
    note = Column(Text)
    changed_by = Column(String)
    
    # Relationships
    order = relationship("Order", back_populates="status_history")

class OrderTracking(Base, IDMixin, TimestampMixin):
    __tablename__ = "order_tracking"
    
    order_id = Column(String, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False)
    lat = Column(Float, nullable=False)
    lng = Column(Float, nullable=False)
    accuracy = Column(Float)
    
    # Relationships
    order = relationship("Order", back_populates="tracking")