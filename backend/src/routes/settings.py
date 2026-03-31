from fastapi import APIRouter, Depends
from ..config.database import db
from ..middleware.auth import get_current_admin
from ..services.auth_service import generate_id
from datetime import datetime, timezone
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/settings", tags=["Settings"])
notifications_router = APIRouter(prefix="/notifications", tags=["Notifications"])

@router.get("/")
async def get_settings(current_user=Depends(get_current_admin)):
    tenant = await db.tenants.find_one({"id": current_user["tenant_id"]}, {"_id": 0})
    if not tenant:
        return {}
    return tenant

@router.patch("/theme")
async def update_theme(data: dict, current_user=Depends(get_current_admin)):
    await db.tenants.update_one(
        {"id": current_user["tenant_id"]},
        {"$set": {"theme_tokens": data.get("theme_tokens", {}), "theme_font": data.get("theme_font", "Inter")}}
    )
    return {"message": "Theme updated", "success": True}

@router.patch("/profile")
async def update_profile(data: dict, current_user=Depends(get_current_admin)):
    allowed = ["business_name", "tagline", "description", "phone", "email", "address", "logo_url", "banner_url"]
    update = {k: v for k, v in data.items() if k in allowed}
    if update:
        await db.tenants.update_one({"id": current_user["tenant_id"]}, {"$set": update})
    return {"message": "Profile updated", "success": True}

@router.patch("/order-modes")
async def update_order_modes(data: dict, current_user=Depends(get_current_admin)):
    update = {}
    if "dine_in_enabled" in data: update["dine_in_enabled"] = data["dine_in_enabled"]
    if "takeout_enabled" in data: update["takeout_enabled"] = data["takeout_enabled"]
    if "delivery_enabled" in data: update["delivery_enabled"] = data["delivery_enabled"]
    if update:
        await db.tenants.update_one({"id": current_user["tenant_id"]}, {"$set": update})
    return {"message": "Order modes updated", "success": True}

@router.patch("/delivery")
async def update_delivery(data: dict, current_user=Depends(get_current_admin)):
    allowed = ["km_radius", "delivery_fee", "delivery_fee_type", "free_delivery_above", "min_order_amount", "estimated_delivery_mins"]
    update = {k: v for k, v in data.items() if k in allowed}
    if update:
        await db.tenants.update_one({"id": current_user["tenant_id"]}, {"$set": update})
    return {"message": "Delivery settings updated", "success": True}

@router.patch("/tax")
async def update_tax(data: dict, current_user=Depends(get_current_admin)):
    allowed = ["tax_rate", "tax_name", "tax_inclusive", "gst_number"]
    update = {k: v for k, v in data.items() if k in allowed}
    if update:
        await db.tenants.update_one({"id": current_user["tenant_id"]}, {"$set": update})
    return {"message": "Tax settings updated", "success": True}

@router.patch("/hours")
async def update_hours(data: dict, current_user=Depends(get_current_admin)):
    await db.tenants.update_one({"id": current_user["tenant_id"]}, {"$set": {"operating_hours": data.get("operating_hours",{})}})
    return {"message": "Hours updated", "success": True}

# ── NOTIFICATIONS ──

@notifications_router.get("/")
async def get_notifications(current_user=Depends(get_current_admin)):
    notifs = await db.notifications.find(
        {"tenant_id": current_user.get("tenant_id"), "user_id": current_user["id"]},
        {"_id": 0}
    ).sort("created_at", -1).to_list(50)
    return notifs

@notifications_router.get("/unread-count")
async def unread_count(current_user=Depends(get_current_admin)):
    count = await db.notifications.count_documents({"user_id": current_user["id"], "is_read": False})
    return {"count": count}

@notifications_router.patch("/read-all")
async def mark_all_read(current_user=Depends(get_current_admin)):
    await db.notifications.update_many({"user_id": current_user["id"]}, {"$set": {"is_read": True}})
    return {"message": "All marked read", "success": True}

@notifications_router.patch("/{notif_id}/read")
async def mark_read(notif_id: str, current_user=Depends(get_current_admin)):
    await db.notifications.update_one({"id": notif_id}, {"$set": {"is_read": True}})
    return {"success": True}
