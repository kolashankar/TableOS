from sqlalchemy import Column, String, Integer, Boolean, Float, JSON, Text, ForeignKey, ARRAY
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import ARRAY as PG_ARRAY
from ..config.database import Base
from .base import TimestampMixin, IDMixin

class MenuCategory(Base, IDMixin, TimestampMixin):
    __tablename__ = "menu_categories"
    
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)
    description = Column(Text)
    image_url = Column(String)
    sort_order = Column(Integer, default=0, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    parent_id = Column(String, ForeignKey("menu_categories.id"))
    
    # Relationships
    tenant = relationship("Tenant", back_populates="menu_categories")
    items = relationship("MenuItem", back_populates="category")
    parent = relationship("MenuCategory", remote_side="MenuCategory.id", back_populates="children")
    children = relationship("MenuCategory", back_populates="parent")

class MenuItem(Base, IDMixin, TimestampMixin):
    __tablename__ = "menu_items"
    
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    category_id = Column(String, ForeignKey("menu_categories.id"), nullable=False)
    
    name = Column(String, nullable=False)
    description = Column(Text)
    short_description = Column(String)
    image_url = Column(String)
    images = Column(PG_ARRAY(String), default=list)
    video_url = Column(String)
    model_3d_url = Column(String)
    
    # Pricing
    base_price = Column(Integer, nullable=False)  # paise
    compare_price = Column(Integer)  # paise
    
    # CRITICAL: Item-level fulfillment
    fulfillment_types = Column(
        PG_ARRAY(String), 
        default=lambda: ["dine_in", "takeout", "delivery"],
        nullable=False
    )
    
    # Classification
    is_veg = Column(Boolean, default=True, nullable=False)
    is_vegan = Column(Boolean, default=False, nullable=False)
    is_gluten_free = Column(Boolean, default=False, nullable=False)
    spice_level = Column(Integer)  # 0-3
    calories = Column(Integer)
    allergens = Column(PG_ARRAY(String), default=list)
    tags = Column(PG_ARRAY(String), default=list)
    
    # Availability
    is_available = Column(Boolean, default=True, nullable=False)
    available_from = Column(String)  # "11:00"
    available_to = Column(String)  # "15:00"
    available_days = Column(PG_ARRAY(Integer), default=lambda: [0,1,2,3,4,5,6])
    
    # Stock
    track_stock = Column(Boolean, default=False, nullable=False)
    stock_qty = Column(Integer)
    low_stock_alert = Column(Integer)
    
    # Meta
    preparation_mins = Column(Integer, default=15, nullable=False)
    sort_order = Column(Integer, default=0, nullable=False)
    is_featured = Column(Boolean, default=False, nullable=False)
    
    # Relationships
    tenant = relationship("Tenant", back_populates="menu_items")
    category = relationship("MenuCategory", back_populates="items")
    variants = relationship("MenuItemVariant", back_populates="menu_item", cascade="all, delete-orphan")
    add_on_groups = relationship("AddOnGroup", back_populates="menu_item", cascade="all, delete-orphan")
    order_items = relationship("OrderItem", back_populates="menu_item")
    reviews = relationship("Review", back_populates="menu_item")

class MenuItemVariant(Base, IDMixin):
    __tablename__ = "menu_item_variants"
    
    menu_item_id = Column(String, ForeignKey("menu_items.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)  # "Small", "Medium", "Large"
    price = Column(Integer, nullable=False)  # paise
    is_available = Column(Boolean, default=True, nullable=False)
    sort_order = Column(Integer, default=0, nullable=False)
    
    # Relationships
    menu_item = relationship("MenuItem", back_populates="variants")

class AddOnGroup(Base, IDMixin):
    __tablename__ = "add_on_groups"
    
    menu_item_id = Column(String, ForeignKey("menu_items.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)  # "Choose your base"
    is_required = Column(Boolean, default=False, nullable=False)
    min_select = Column(Integer, default=0, nullable=False)
    max_select = Column(Integer, default=1, nullable=False)
    sort_order = Column(Integer, default=0, nullable=False)
    
    # Relationships
    menu_item = relationship("MenuItem", back_populates="add_on_groups")
    options = relationship("AddOnOption", back_populates="group", cascade="all, delete-orphan")

class AddOnOption(Base, IDMixin):
    __tablename__ = "add_on_options"
    
    group_id = Column(String, ForeignKey("add_on_groups.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)
    price = Column(Integer, default=0, nullable=False)  # paise
    is_available = Column(Boolean, default=True, nullable=False)
    sort_order = Column(Integer, default=0, nullable=False)
    
    # Relationships
    group = relationship("AddOnGroup", back_populates="options")