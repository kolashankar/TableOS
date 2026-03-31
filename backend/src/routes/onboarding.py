from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timezone
from ..config.database import db
from ..middleware.auth import get_current_user
from ..services.auth_service import generate_id, hash_password
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/onboarding", tags=["Onboarding"])

class OnboardingData(BaseModel):
    business_name: str
    slug: str
    tagline: Optional[str] = ""
    description: Optional[str] = ""
    business_type: str = "restaurant"
    phone: Optional[str] = ""
    email: Optional[str] = ""
    address: Optional[str] = ""
    dine_in_enabled: bool = True
    takeout_enabled: bool = True
    delivery_enabled: bool = True

@router.post("/create-tenant")
async def create_tenant(data: OnboardingData, current_user=Depends(get_current_user)):
    existing = await db.tenants.find_one({"slug": data.slug}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Slug already taken")

    tenant = {
        "id": generate_id(),
        "slug": data.slug,
        "business_name": data.business_name,
        "tagline": data.tagline,
        "description": data.description,
        "business_type": data.business_type,
        "phone": data.phone,
        "email": data.email,
        "address": data.address,
        "dine_in_enabled": data.dine_in_enabled,
        "takeout_enabled": data.takeout_enabled,
        "delivery_enabled": data.delivery_enabled,
        "tax_rate": 0.05,
        "delivery_fee": 4000,
        "estimated_delivery_mins": 45,
        "km_radius": 5.0,
        "cash_enabled": True,
        "status": "active",
        "logo_url": None,
        "banner_url": None,
        "theme_tokens": None,
        "operating_hours": {
            "monday": {"open": "09:00", "close": "22:00", "closed": False},
            "tuesday": {"open": "09:00", "close": "22:00", "closed": False},
            "wednesday": {"open": "09:00", "close": "22:00", "closed": False},
            "thursday": {"open": "09:00", "close": "22:00", "closed": False},
            "friday": {"open": "09:00", "close": "23:00", "closed": False},
            "saturday": {"open": "10:00", "close": "23:00", "closed": False},
            "sunday": {"open": "10:00", "close": "22:00", "closed": False},
        },
        "created_at": datetime.now(timezone.utc).isoformat(),
    }

    await db.tenants.insert_one(tenant)
    await db.users.update_one({"id": current_user["id"]}, {"$set": {"tenant_id": tenant["id"]}})

    tenant.pop("_id", None)
    return {"tenant": tenant, "message": "Tenant created successfully"}
