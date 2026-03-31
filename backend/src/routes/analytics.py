from fastapi import APIRouter, Depends, Query
from typing import Optional
from datetime import datetime, timezone, timedelta
from ..config.database import db
from ..middleware.auth import get_current_admin
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/dashboard")
async def get_admin_dashboard_stats(current_user=Depends(get_current_admin)):
    tid = current_user["tenant_id"]
    total_orders = await db.orders.count_documents({"tenant_id": tid})
    pending = await db.orders.count_documents({"tenant_id": tid, "status": "PENDING"})
    preparing = await db.orders.count_documents({"tenant_id": tid, "status": "PREPARING"})
    completed = await db.orders.count_documents({"tenant_id": tid, "status": {"$in": ["SERVED", "DELIVERED", "PICKED_UP"]}})
    cancelled = await db.orders.count_documents({"tenant_id": tid, "status": "CANCELLED"})
    total_items = await db.menu_items.count_documents({"tenant_id": tid})
    total_tables = await db.dining_tables.count_documents({"tenant_id": tid})
    total_cats = await db.menu_categories.count_documents({"tenant_id": tid})
    total_customers = await db.users.count_documents({"tenant_id": tid, "role": "CUSTOMER"})

    pipe = [{"$match": {"tenant_id": tid, "status": {"$in": ["SERVED", "DELIVERED", "PICKED_UP"]}}}, {"$group": {"_id": None, "total": {"$sum": "$total_amount"}}}]
    rev = await db.orders.aggregate(pipe).to_list(1)
    total_revenue = rev[0]["total"] if rev else 0

    return {
        "total_orders": total_orders, "pending_orders": pending, "preparing_orders": preparing,
        "completed_orders": completed, "cancelled_orders": cancelled,
        "total_menu_items": total_items, "total_tables": total_tables,
        "total_categories": total_cats, "total_revenue": total_revenue, "total_customers": total_customers,
    }

@router.get("/revenue-chart")
async def revenue_chart(days: int = Query(30), current_user=Depends(get_current_admin)):
    tid = current_user["tenant_id"]
    since = (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()
    pipe = [
        {"$match": {"tenant_id": tid, "status": {"$in": ["SERVED", "DELIVERED", "PICKED_UP"]}, "created_at": {"$gte": since}}},
        {"$addFields": {"date_str": {"$substr": ["$created_at", 0, 10]}}},
        {"$group": {"_id": "$date_str", "revenue": {"$sum": "$total_amount"}, "orders": {"$sum": 1}}},
        {"$sort": {"_id": 1}},
    ]
    data = await db.orders.aggregate(pipe).to_list(90)
    return [{"date": d["_id"], "revenue": d["revenue"], "orders": d["orders"]} for d in data]

@router.get("/orders-by-type")
async def orders_by_type(current_user=Depends(get_current_admin)):
    tid = current_user["tenant_id"]
    pipe = [{"$match": {"tenant_id": tid}}, {"$group": {"_id": "$type", "count": {"$sum": 1}}}]
    data = await db.orders.aggregate(pipe).to_list(10)
    return [{"type": d["_id"], "count": d["count"]} for d in data]

@router.get("/popular-items")
async def popular_items(limit: int = Query(10), current_user=Depends(get_current_admin)):
    tid = current_user["tenant_id"]
    pipe = [
        {"$match": {"tenant_id": tid, "status": {"$in": ["SERVED", "DELIVERED", "PICKED_UP"]}}},
        {"$unwind": "$items"},
        {"$group": {"_id": "$items.name", "total_qty": {"$sum": "$items.quantity"}, "total_revenue": {"$sum": "$items.total_price"}}},
        {"$sort": {"total_qty": -1}},
        {"$limit": limit},
    ]
    data = await db.orders.aggregate(pipe).to_list(limit)
    return [{"name": d["_id"], "quantity": d["total_qty"], "revenue": d["total_revenue"]} for d in data]

@router.get("/orders-by-hour")
async def orders_by_hour(current_user=Depends(get_current_admin)):
    tid = current_user["tenant_id"]
    pipe = [
        {"$match": {"tenant_id": tid}},
        {"$addFields": {"hour": {"$substr": ["$created_at", 11, 2]}}},
        {"$group": {"_id": "$hour", "count": {"$sum": 1}}},
        {"$sort": {"_id": 1}},
    ]
    data = await db.orders.aggregate(pipe).to_list(24)
    return [{"hour": d["_id"], "count": d["count"]} for d in data]
