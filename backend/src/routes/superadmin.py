from fastapi import APIRouter, HTTPException, Depends, Query
from typing import Optional
from datetime import datetime, timezone
from ..config.database import db
from ..middleware.auth import get_current_super_admin
from ..services.auth_service import generate_id, hash_password
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/superadmin", tags=["Super Admin"])

@router.get("/dashboard/stats")
async def get_dashboard_stats(current_user=Depends(get_current_super_admin)):
    total_tenants = await db.tenants.count_documents({})
    active_tenants = await db.tenants.count_documents({"status": "active"})
    total_users = await db.users.count_documents({})
    total_orders = await db.orders.count_documents({})
    return {
        "total_tenants": total_tenants,
        "active_tenants": active_tenants,
        "onboarding_tenants": total_tenants - active_tenants,
        "total_users": total_users,
        "total_orders": total_orders,
        "mrr": 0,
        "total_orders_today": 0,
    }

@router.get("/tenants")
async def list_tenants(
    status: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    current_user=Depends(get_current_super_admin)
):
    query = {}
    if status:
        query["status"] = status
    if search:
        query["business_name"] = {"$regex": search, "$options": "i"}
    tenants = await db.tenants.find(query, {"_id": 0}).sort("created_at", -1).to_list(200)
    return tenants

@router.get("/tenants/{tenant_id}")
async def get_tenant(tenant_id: str, current_user=Depends(get_current_super_admin)):
    tenant = await db.tenants.find_one({"id": tenant_id}, {"_id": 0})
    if not tenant:
        raise HTTPException(status_code=404, detail="Tenant not found")
    return tenant

@router.patch("/tenants/{tenant_id}/status")
async def update_tenant_status(tenant_id: str, status: str = Query(...), current_user=Depends(get_current_super_admin)):
    await db.tenants.update_one({"id": tenant_id}, {"$set": {"status": status}})
    return {"message": f"Tenant status updated to {status}", "success": True}

@router.post("/tenants")
async def create_tenant(data: dict, current_user=Depends(get_current_super_admin)):
    tenant = {
        "id": generate_id(),
        "slug": data.get("slug", ""),
        "business_name": data.get("business_name", ""),
        "tagline": data.get("tagline", ""),
        "description": data.get("description", ""),
        "business_type": data.get("business_type", "restaurant"),
        "phone": data.get("phone", ""),
        "email": data.get("email", ""),
        "address": data.get("address", ""),
        "dine_in_enabled": data.get("dine_in_enabled", True),
        "takeout_enabled": data.get("takeout_enabled", True),
        "delivery_enabled": data.get("delivery_enabled", True),
        "tax_rate": data.get("tax_rate", 0),
        "delivery_fee": data.get("delivery_fee", 0),
        "status": "active",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.tenants.insert_one(tenant)
    tenant.pop("_id", None)
    return tenant

@router.get("/users")
async def list_users(current_user=Depends(get_current_super_admin)):
    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).sort("created_at", -1).to_list(500)
    return users
