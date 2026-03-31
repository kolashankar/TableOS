from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict
from datetime import datetime

# Tenant Schemas
class TenantCreate(BaseModel):
    slug: str
    business_name: str
    business_type: str = "restaurant"
    email: EmailStr
    phone: str

class TenantUpdate(BaseModel):
    business_name: Optional[str] = None
    tagline: Optional[str] = None
    description: Optional[str] = None
    logo_url: Optional[str] = None
    banner_url: Optional[str] = None
    cuisine_types: Optional[List[str]] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    operating_hours: Optional[Dict] = None
    theme_tokens: Optional[Dict] = None

class TenantResponse(BaseModel):
    id: str
    slug: str
    business_name: str
    business_type: str
    email: Optional[str]
    phone: Optional[str]
    status: str
    logo_url: Optional[str]
    created_at: datetime
    
    model_config = {"from_attributes": True}

# Plan Schemas
class PlanResponse(BaseModel):
    id: str
    name: str
    slug: str
    price_monthly: int
    price_yearly: int
    max_tables: int
    max_menu_items: int
    features: Optional[Dict]
    
    model_config = {"from_attributes": True}

# Layout Template Schemas
class LayoutTemplateResponse(BaseModel):
    id: str
    name: str
    slug: str
    description: Optional[str]
    preview_image_url: str
    color_presets: List[Dict]
    
    model_config = {"from_attributes": True}