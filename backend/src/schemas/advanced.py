# Phase 9-15 Backend Features
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

# Loyalty Schemas
class LoyaltyRuleCreate(BaseModel):
    name: str
    type: str  # points_per_rupee | birthday_bonus | tier_upgrade
    config: dict

class LoyaltyAccountResponse(BaseModel):
    id: str
    user_id: str
    points: int
    lifetime_points: int
    tier: str
    
    model_config = {"from_attributes": True}

# Coupon Schemas
class CouponCreate(BaseModel):
    code: str
    type: str  # percentage | flat | free_delivery
    value: float
    min_order_amount: int = 0
    valid_from: datetime
    valid_to: datetime

class CouponResponse(BaseModel):
    id: str
    code: str
    type: str
    value: float
    is_active: bool
    
    model_config = {"from_attributes": True}

# Review Schemas
class ReviewCreate(BaseModel):
    order_id: Optional[str] = None
    menu_item_id: Optional[str] = None
    overall_rating: int  # 1-5
    comment: Optional[str] = None

class ReviewResponse(BaseModel):
    id: str
    overall_rating: int
    comment: Optional[str]
    ai_sentiment: Optional[str]
    created_at: datetime
    
    model_config = {"from_attributes": True}

# Analytics Schemas
class AnalyticsResponse(BaseModel):
    total_orders: int
    total_revenue: int
    avg_order_value: int
    top_items: List[dict]