from fastapi import APIRouter, Depends, Query
from typing import Optional
from ..config.database import db
from ..middleware.auth import get_current_staff
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/waiter", tags=["Waiter"])

@router.get("/tables")
async def get_waiter_tables(current_user=Depends(get_current_staff)):
    tables = await db.dining_tables.find(
        {"tenant_id": current_user["tenant_id"]}, {"_id": 0}
    ).sort("name", 1).to_list(200)

    for table in tables:
        active_order = await db.orders.find_one(
            {"table_id": table["id"], "status": {"$nin": ["SERVED", "CANCELLED", "DELIVERED", "PICKED_UP"]}},
            {"_id": 0}
        )
        table["active_order"] = active_order

    return tables

@router.get("/orders")
async def get_waiter_orders(status: Optional[str] = Query(None), current_user=Depends(get_current_staff)):
    query = {"tenant_id": current_user["tenant_id"], "type": {"$in": ["DINE_IN", "TAKEOUT"]}}
    if status:
        query["status"] = status
    else:
        query["status"] = {"$nin": ["CANCELLED", "DELIVERED"]}
    orders = await db.orders.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    return orders

@router.get("/active-orders")
async def get_active_orders(current_user=Depends(get_current_staff)):
    orders = await db.orders.find(
        {
            "tenant_id": current_user["tenant_id"],
            "status": {"$in": ["PENDING", "CONFIRMED", "PREPARING", "READY"]},
        },
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    return orders
