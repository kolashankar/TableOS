# Menu Schemas
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class MenuCategoryCreate(BaseModel):
    name: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    sort_order: int = 0

class MenuCategoryResponse(BaseModel):
    id: str
    name: str
    description: Optional[str]
    sort_order: int
    is_active: bool
    
    model_config = {"from_attributes": True}

class MenuItemCreate(BaseModel):
    category_id: str
    name: str
    description: Optional[str] = None
    base_price: int  # paise
    fulfillment_types: List[str] = ["dine_in", "takeout", "delivery"]
    is_veg: bool = True
    is_available: bool = True
    preparation_mins: int = 15

class MenuItemUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    base_price: Optional[int] = None
    fulfillment_types: Optional[List[str]] = None
    is_veg: Optional[bool] = None
    is_available: Optional[bool] = None

class MenuItemResponse(BaseModel):
    id: str
    name: str
    description: Optional[str]
    base_price: int
    fulfillment_types: str  # JSON string for SQLite
    is_veg: bool
    is_available: bool
    category_id: str
    
    model_config = {"from_attributes": True}