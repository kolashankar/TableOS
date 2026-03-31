from fastapi import APIRouter, Depends, Query
from typing import Optional
from datetime import datetime, timezone
from ..config.database import db
from ..middleware.auth import get_current_user
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/delivery", tags=["Delivery"])

@router.get("/orders")
async def get_delivery_orders(current_user=Depends(get_current_user)):
    orders = await db.orders.find(
        {
            "delivery_agent_id": current_user["id"],
            "type": "DELIVERY",
            "status": {"$in": ["READY", "OUT_FOR_DELIVERY"]},
        },
        {"_id": 0}
    ).sort("created_at", -1).to_list(50)
    return orders

@router.get("/available")
async def get_available_deliveries(current_user=Depends(get_current_user)):
    orders = await db.orders.find(
        {
            "tenant_id": current_user.get("tenant_id"),
            "type": "DELIVERY",
            "status": "READY",
            "delivery_agent_id": None,
        },
        {"_id": 0}
    ).sort("created_at", 1).to_list(50)
    return orders

@router.patch("/orders/{order_id}/pickup")
async def pickup_order(order_id: str, current_user=Depends(get_current_user)):
    await db.orders.update_one(
        {"id": order_id},
        {"$set": {
            "status": "OUT_FOR_DELIVERY",
            "delivery_agent_id": current_user["id"],
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }}
    )
    return {"message": "Order picked up for delivery", "success": True}

@router.patch("/orders/{order_id}/deliver")
async def deliver_order(order_id: str, current_user=Depends(get_current_user)):
    await db.orders.update_one(
        {"id": order_id},
        {"$set": {
            "status": "DELIVERED",
            "delivered_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }}
    )
    return {"message": "Order delivered", "success": True}

@router.get("/history")
async def delivery_history(current_user=Depends(get_current_user)):
    orders = await db.orders.find(
        {"delivery_agent_id": current_user["id"], "status": "DELIVERED"},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    return orders
