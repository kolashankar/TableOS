from fastapi import APIRouter, Depends, Query
from typing import Optional
from datetime import datetime, timezone
from ..config.database import db
from ..middleware.auth import get_current_admin
from ..services.auth_service import generate_id
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/dashboard")
async def get_admin_dashboard_stats(current_user=Depends(get_current_admin)):
    tenant_id = current_user["tenant_id"]
    total_orders = await db.orders.count_documents({"tenant_id": tenant_id})
    pending_orders = await db.orders.count_documents({"tenant_id": tenant_id, "status": "PENDING"})
    preparing_orders = await db.orders.count_documents({"tenant_id": tenant_id, "status": "PREPARING"})
    completed_orders = await db.orders.count_documents({"tenant_id": tenant_id, "status": {"$in": ["SERVED", "DELIVERED", "PICKED_UP"]}})
    total_menu_items = await db.menu_items.count_documents({"tenant_id": tenant_id})
    total_tables = await db.dining_tables.count_documents({"tenant_id": tenant_id})
    total_categories = await db.menu_categories.count_documents({"tenant_id": tenant_id})

    pipeline = [
        {"$match": {"tenant_id": tenant_id, "status": {"$in": ["SERVED", "DELIVERED", "PICKED_UP"]}}},
        {"$group": {"_id": None, "total_revenue": {"$sum": "$total_amount"}}},
    ]
    revenue_result = await db.orders.aggregate(pipeline).to_list(1)
    total_revenue = revenue_result[0]["total_revenue"] if revenue_result else 0

    return {
        "total_orders": total_orders,
        "pending_orders": pending_orders,
        "preparing_orders": preparing_orders,
        "completed_orders": completed_orders,
        "total_menu_items": total_menu_items,
        "total_tables": total_tables,
        "total_categories": total_categories,
        "total_revenue": total_revenue,
    }

@router.get("/orders-by-type")
async def orders_by_type(current_user=Depends(get_current_admin)):
    tenant_id = current_user["tenant_id"]
    pipeline = [
        {"$match": {"tenant_id": tenant_id}},
        {"$group": {"_id": "$type", "count": {"$sum": 1}}},
    ]
    result = await db.orders.aggregate(pipeline).to_list(10)
    return {item["_id"]: item["count"] for item in result}
