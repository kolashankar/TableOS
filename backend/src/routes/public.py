from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from ..config.database import db
import math
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/public", tags=["Public APIs"])

@router.get("/config/{tenant_slug}")
async def get_tenant_config(tenant_slug: str):
    tenant = await db.tenants.find_one({"slug": tenant_slug}, {"_id": 0})
    if not tenant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return {
        "slug": tenant["slug"],
        "business_name": tenant.get("business_name", ""),
        "tagline": tenant.get("tagline", ""),
        "description": tenant.get("description", ""),
        "logo_url": tenant.get("logo_url"),
        "banner_url": tenant.get("banner_url"),
        "theme_tokens": tenant.get("theme_tokens"),
        "order_modes": {
            "dine_in": tenant.get("dine_in_enabled", True),
            "takeout": tenant.get("takeout_enabled", True),
            "delivery": tenant.get("delivery_enabled", True),
        },
        "operating_hours": tenant.get("operating_hours"),
        "contact": {
            "phone": tenant.get("phone", ""),
            "email": tenant.get("email", ""),
            "address": tenant.get("address", ""),
        },
    }

@router.get("/menu/{tenant_slug}")
async def get_public_menu(tenant_slug: str, mode: Optional[str] = Query("dine_in")):
    tenant = await db.tenants.find_one({"slug": tenant_slug}, {"_id": 0})
    if not tenant:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    items = await db.menu_items.find(
        {"tenant_id": tenant["id"], "is_available": True}, {"_id": 0}
    ).to_list(1000)

    if mode:
        items = [i for i in items if mode in i.get("fulfillment_types", [])]

    categories = await db.menu_categories.find(
        {"tenant_id": tenant["id"]}, {"_id": 0}
    ).sort("sort_order", 1).to_list(500)

    return {"categories": categories, "items": items}

@router.get("/table/{qr_token}")
async def validate_table_qr(qr_token: str):
    table = await db.dining_tables.find_one({"qr_token": qr_token}, {"_id": 0})
    if not table:
        raise HTTPException(status_code=404, detail="Invalid QR code")
    tenant = await db.tenants.find_one({"id": table["tenant_id"]}, {"_id": 0})
    return {
        "table_id": table["id"],
        "table_name": table["name"],
        "section": table.get("section", ""),
        "capacity": table.get("capacity", 4),
        "tenant_slug": tenant["slug"],
        "business_name": tenant["business_name"],
    }

@router.get("/delivery-check")
async def check_delivery_availability(tenant_slug: str, lat: float = 0, lng: float = 0):
    tenant = await db.tenants.find_one({"slug": tenant_slug}, {"_id": 0})
    if not tenant:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    return {
        "available": True,
        "distance": 0,
        "delivery_fee": tenant.get("delivery_fee", 0),
        "estimated_mins": tenant.get("estimated_delivery_mins", 45),
        "message": "Delivery available!",
    }
