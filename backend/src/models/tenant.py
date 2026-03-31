from sqlalchemy import Column, String, Integer, Boolean, Float, JSON, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..config.database import Base
from .base import TimestampMixin, IDMixin

class Plan(Base, IDMixin, TimestampMixin):
    __tablename__ = "plans"
    
    name = Column(String, nullable=False)
    slug = Column(String, unique=True, nullable=False)
    price_monthly = Column(Integer, nullable=False)  # paise
    price_yearly = Column(Integer, nullable=False)  # paise
    max_tables = Column(Integer, default=10, nullable=False)
    max_menu_items = Column(Integer, default=100, nullable=False)
    max_staff = Column(Integer, default=5, nullable=False)
    max_orders_per_month = Column(Integer, default=1000, nullable=False)
    custom_domain_allowed = Column(Boolean, default=False, nullable=False)
    delivery_module_enabled = Column(Boolean, default=True, nullable=False)
    loyalty_module_enabled = Column(Boolean, default=False, nullable=False)
    ai_module_enabled = Column(Boolean, default=False, nullable=False)
    whatsapp_enabled = Column(Boolean, default=False, nullable=False)
    analytics_retention_days = Column(Integer, default=30, nullable=False)
    features = Column(JSON, nullable=True)  # flexible feature flags
    is_active = Column(Boolean, default=True, nullable=False)
    
    # Relationships
    subscriptions = relationship("Subscription", back_populates="plan")

class LayoutTemplate(Base, IDMixin, TimestampMixin):
    __tablename__ = "layout_templates"
    
    name = Column(String, nullable=False)
    slug = Column(String, unique=True, nullable=False)
    description = Column(Text)
    preview_image_url = Column(String, nullable=False)
    thumbnail_url = Column(String, nullable=False)
    config = Column(JSON, nullable=False)  # layout configuration JSON
    color_presets = Column(JSON, nullable=False)  # array of preset color themes
    is_active = Column(Boolean, default=True, nullable=False)
    sort_order = Column(Integer, default=0, nullable=False)
    
    # Relationships
    tenants = relationship("Tenant", back_populates="layout_template")

class Tenant(Base, IDMixin, TimestampMixin):
    __tablename__ = "tenants"
    
    slug = Column(String, unique=True, nullable=False)
    custom_domain = Column(String, unique=True)
    deployment_url = Column(String)
    deployment_status = Column(String, default="pending", nullable=False)
    
    # Business identity
    business_name = Column(String, nullable=False)
    tagline = Column(String)
    description = Column(Text)
    logo_url = Column(String)
    banner_url = Column(String)
    cuisine_types = Column(JSON, default=list)  # array of strings
    business_type = Column(String, default="restaurant", nullable=False)
    
    # Contact
    phone = Column(String)
    whatsapp_number = Column(String)
    email = Column(String)
    address = Column(Text)
    city = Column(String)
    state = Column(String)
    pincode = Column(String)
    lat = Column(Float)
    lng = Column(Float)
    
    # Operating hours
    operating_hours = Column(JSON)  # {monday: {open, close, closed}, ...}
    
    # Theme
    layout_template_id = Column(String, ForeignKey("layout_templates.id"))
    theme_tokens = Column(JSON)  # CSS custom property values
    
    # Order modes
    dine_in_enabled = Column(Boolean, default=True, nullable=False)
    takeout_enabled = Column(Boolean, default=True, nullable=False)
    delivery_enabled = Column(Boolean, default=True, nullable=False)
    
    # Delivery config
    km_radius_enabled = Column(Boolean, default=True, nullable=False)
    km_radius = Column(Float, default=5.0, nullable=False)
    delivery_fee = Column(Integer, default=0, nullable=False)  # paise
    delivery_fee_type = Column(String, default="flat", nullable=False)
    free_delivery_above = Column(Integer, default=0, nullable=False)  # paise
    min_order_amount = Column(Integer, default=0, nullable=False)  # paise
    estimated_delivery_mins = Column(Integer, default=45, nullable=False)
    
    # Payment
    razorpay_key_id = Column(String)
    razorpay_key_secret = Column(String)  # encrypted
    stripe_publishable_key = Column(String)
    stripe_secret_key = Column(String)  # encrypted
    cash_enabled = Column(Boolean, default=True, nullable=False)
    upi_enabled = Column(Boolean, default=True, nullable=False)
    tax_rate = Column(Float, default=0.0, nullable=False)
    tax_inclusive = Column(Boolean, default=False, nullable=False)
    tax_name = Column(String, default="GST", nullable=False)
    gst_number = Column(String)
    
    # Features
    loyalty_enabled = Column(Boolean, default=False, nullable=False)
    reviews_enabled = Column(Boolean, default=True, nullable=False)
    ai_enabled = Column(Boolean, default=False, nullable=False)
    whatsapp_enabled = Column(Boolean, default=False, nullable=False)
    
    # Social
    instagram_url = Column(String)
    facebook_url = Column(String)
    google_maps_url = Column(String)
    
    # Subscription
    plan_id = Column(String, ForeignKey("plans.id"))
    status = Column(String, default="onboarding", nullable=False)
    
    # Relationships
    layout_template = relationship("LayoutTemplate", back_populates="tenants")
    users = relationship("User", back_populates="tenant")
    menu_categories = relationship("MenuCategory", back_populates="tenant", cascade="all, delete-orphan")
    menu_items = relationship("MenuItem", back_populates="tenant", cascade="all, delete-orphan")
    tables = relationship("DiningTable", back_populates="tenant", cascade="all, delete-orphan")
    orders = relationship("Order", back_populates="tenant")
    customers = relationship("Customer", back_populates="tenant", cascade="all, delete-orphan")
    staff = relationship("Staff", back_populates="tenant", cascade="all, delete-orphan")
    delivery_agents = relationship("DeliveryAgent", back_populates="tenant", cascade="all, delete-orphan")
    coupons = relationship("Coupon", back_populates="tenant", cascade="all, delete-orphan")
    loyalty_rules = relationship("LoyaltyRule", back_populates="tenant", cascade="all, delete-orphan")
    notifications = relationship("Notification", back_populates="tenant")
    reviews = relationship("Review", back_populates="tenant")
    bank_account = relationship("BankAccount", back_populates="tenant", uselist=False)
    subscription = relationship("Subscription", back_populates="tenant", uselist=False)
    analytics = relationship("AnalyticsEvent", back_populates="tenant")

class Subscription(Base, IDMixin, TimestampMixin):
    __tablename__ = "subscriptions"
    
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), unique=True, nullable=False)
    plan_id = Column(String, ForeignKey("plans.id"), nullable=False)
    status = Column(String, default="active", nullable=False)
    current_period_start = Column(DateTime(timezone=True), nullable=False)
    current_period_end = Column(DateTime(timezone=True), nullable=False)
    cancel_at_period_end = Column(Boolean, default=False, nullable=False)
    gateway_sub_id = Column(String)
    
    # Relationships
    tenant = relationship("Tenant", back_populates="subscription")
    plan = relationship("Plan", back_populates="subscriptions")