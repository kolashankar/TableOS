from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Optional
import logging
import json

from ..config.database import get_db
from ..models.tenant import Tenant
from ..models.tables import DiningTable

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/public", tags=["Public APIs"])

@router.get("/config/{tenant_slug}")
async def get_tenant_config(
    tenant_slug: str,
    db: AsyncSession = Depends(get_db)
):
    """Get public tenant configuration (theme, hours, etc.)"""
    
    result = await db.execute(
        select(Tenant).filter(Tenant.slug == tenant_slug)
    )
    tenant = result.scalar_one_or_none()
    
    if not tenant:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Restaurant not found")
    
    return {
        "slug": tenant.slug,
        "business_name": tenant.business_name,
        "tagline": tenant.tagline,
        "description": tenant.description,
        "logo_url": tenant.logo_url,
        "banner_url": tenant.banner_url,
        "theme_tokens": tenant.theme_tokens,
        "order_modes": {
            "dine_in": tenant.dine_in_enabled,
            "takeout": tenant.takeout_enabled,
            "delivery": tenant.delivery_enabled
        },
        "operating_hours": tenant.operating_hours,
        "contact": {
            "phone": tenant.phone,
            "email": tenant.email,
            "address": tenant.address
        }
    }

@router.get("/table/{qr_token}")
async def validate_table_qr(
    qr_token: str,
    db: AsyncSession = Depends(get_db)
):
    """Validate QR token and get table info"""
    
    result = await db.execute(
        select(DiningTable).filter(DiningTable.qr_token == qr_token)
    )
    table = result.scalar_one_or_none()
    
    if not table:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Invalid QR code")
    
    # Get tenant
    tenant_result = await db.execute(
        select(Tenant).filter(Tenant.id == table.tenant_id)
    )
    tenant = tenant_result.scalar_one()
    
    return {
        "table_id": table.id,
        "table_name": table.name,
        "section": table.section,
        "capacity": table.capacity,
        "tenant_slug": tenant.slug,
        "business_name": tenant.business_name
    }

@router.get("/delivery-check")
async def check_delivery_availability(
    tenant_slug: str,
    lat: float,
    lng: float,
    db: AsyncSession = Depends(get_db)
):
    """Check if delivery is available for given location (KM radius check)"""
    
    result = await db.execute(
        select(Tenant).filter(Tenant.slug == tenant_slug)
    )
    tenant = result.scalar_one_or_none()
    
    if not tenant:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Restaurant not found")
    
    # Calculate distance using Haversine formula (simplified)
    import math
    
    if not tenant.lat or not tenant.lng:
        return {
            "available": True,
            "distance": 0,
            "delivery_fee": tenant.delivery_fee,
            "message": "Delivery available (location not configured)"
        }
    
    # Haversine formula
    R = 6371  # Earth's radius in km
    
    lat1 = math.radians(tenant.lat)
    lat2 = math.radians(lat)
    dlat = math.radians(lat - tenant.lat)
    dlng = math.radians(lng - tenant.lng)
    
    a = math.sin(dlat/2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlng/2)**2
    c = 2 * math.asin(math.sqrt(a))
    distance = R * c
    
    # Check if within radius
    if tenant.km_radius_enabled and distance > tenant.km_radius:
        return {
            "available": False,
            "distance": round(distance, 2),
            "max_radius": tenant.km_radius,
            "message": f"Sorry, we deliver within {tenant.km_radius} km only"
        }
    
    return {
        "available": True,
        "distance": round(distance, 2),
        "delivery_fee": tenant.delivery_fee,
        "estimated_mins": tenant.estimated_delivery_mins,
        "message": "Delivery available!"
    }