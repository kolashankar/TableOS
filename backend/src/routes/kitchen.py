from fastapi import APIRouter, Depends, Query
from typing import Optional
from datetime import datetime, timezone
from ..config.database import db
from ..middleware.auth import get_current_staff
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/kitchen", tags=["Kitchen Display"])

@router.get("/orders")
async def get_kitchen_orders(current_user=Depends(get_current_staff)):
    orders = await db.orders.find(
        {
            "tenant_id": current_user["tenant_id"],
            "status": {"$in": ["CONFIRMED", "PREPARING"]},
        },
        {"_id": 0}
    ).sort("created_at", 1).to_list(100)
    return orders

@router.get("/queue")
async def get_kitchen_queue(current_user=Depends(get_current_staff)):
    pending = await db.orders.find(
        {"tenant_id": current_user["tenant_id"], "status": "PENDING"},
        {"_id": 0}
    ).sort("created_at", 1).to_list(50)

    preparing = await db.orders.find(
        {"tenant_id": current_user["tenant_id"], "status": "PREPARING"},
        {"_id": 0}
    ).sort("created_at", 1).to_list(50)

    ready = await db.orders.find(
        {"tenant_id": current_user["tenant_id"], "status": "READY"},
        {"_id": 0}
    ).sort("created_at", 1).to_list(50)

    return {"pending": pending, "preparing": preparing, "ready": ready}

@router.patch("/orders/{order_id}/start")
async def start_preparing(order_id: str, current_user=Depends(get_current_staff)):
    await db.orders.update_one(
        {"id": order_id, "tenant_id": current_user["tenant_id"]},
        {"$set": {"status": "PREPARING", "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    return {"message": "Order now preparing", "success": True}

@router.patch("/orders/{order_id}/ready")
async def mark_ready(order_id: str, current_user=Depends(get_current_staff)):
    await db.orders.update_one(
        {"id": order_id, "tenant_id": current_user["tenant_id"]},
        {"$set": {"status": "READY", "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    return {"message": "Order is ready", "success": True}
