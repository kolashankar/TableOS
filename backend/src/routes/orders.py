from fastapi import APIRouter, HTTPException, Depends, Query
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, timedelta, timezone
from ..config.database import db
from ..middleware.auth import get_current_admin, get_current_user, get_current_staff
from ..services.auth_service import generate_id
import secrets
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/orders", tags=["Orders"])

class OrderItemCreate(BaseModel):
    menu_item_id: str
    quantity: int = 1
    notes: Optional[str] = None

class OrderCreate(BaseModel):
    items: List[OrderItemCreate]
    type: str = "DINE_IN"
    table_id: Optional[str] = None
    guest_name: Optional[str] = None
    guest_phone: Optional[str] = None
    delivery_address: Optional[dict] = None
    payment_method: Optional[str] = "cash"
    special_instructions: Optional[str] = None

class StatusUpdate(BaseModel):
    status: str

@router.post("/")
async def create_order(data: OrderCreate, tenant_slug: str = Query(...), current_user=Depends(get_current_user)):
    tenant = await db.tenants.find_one({"slug": tenant_slug}, {"_id": 0})
    if not tenant:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    subtotal = 0
    order_items = []
    for item_data in data.items:
        menu_item = await db.menu_items.find_one({"id": item_data.menu_item_id}, {"_id": 0})
        if not menu_item:
            raise HTTPException(status_code=404, detail=f"Menu item {item_data.menu_item_id} not found")
        item_total = menu_item["base_price"] * item_data.quantity
        subtotal += item_total
        order_items.append({
            "menu_item_id": menu_item["id"],
            "name": menu_item["name"],
            "quantity": item_data.quantity,
            "unit_price": menu_item["base_price"],
            "total_price": item_total,
            "notes": item_data.notes,
            "status": "pending",
        })

    tax_rate = tenant.get("tax_rate", 0)
    tax_amount = int(subtotal * tax_rate)
    delivery_fee = tenant.get("delivery_fee", 0) if data.type == "DELIVERY" else 0
    total_amount = subtotal + tax_amount + delivery_fee

    order = {
        "id": generate_id(),
        "tenant_id": tenant["id"],
        "order_number": f"ORD-{secrets.randbelow(10000):04d}",
        "customer_id": current_user["id"],
        "guest_name": data.guest_name,
        "guest_phone": data.guest_phone,
        "type": data.type,
        "status": "PENDING",
        "table_id": data.table_id,
        "delivery_address": data.delivery_address,
        "items": order_items,
        "subtotal": subtotal,
        "tax_amount": tax_amount,
        "delivery_fee": delivery_fee,
        "total_amount": total_amount,
        "payment_method": data.payment_method,
        "payment_status": "PENDING",
        "special_instructions": data.special_instructions,
        "assigned_waiter_id": None,
        "delivery_agent_id": None,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }

    if data.type == "DINE_IN":
        order["serve_otp"] = str(secrets.randbelow(9000) + 1000)

    await db.orders.insert_one(order)
    order.pop("_id", None)
    return order

@router.get("/")
async def list_orders(
    status: Optional[str] = Query(None),
    type: Optional[str] = Query(None),
    current_user=Depends(get_current_staff)
):
    query = {"tenant_id": current_user["tenant_id"]}
    if status:
        query["status"] = status
    if type:
        query["type"] = type
    orders = await db.orders.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    return orders

@router.get("/my")
async def my_orders(current_user=Depends(get_current_user)):
    orders = await db.orders.find(
        {"customer_id": current_user["id"]}, {"_id": 0}
    ).sort("created_at", -1).to_list(50)
    return orders

@router.get("/{order_id}")
async def get_order(order_id: str, current_user=Depends(get_current_user)):
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order

@router.patch("/{order_id}/status")
async def update_order_status(order_id: str, data: StatusUpdate, current_user=Depends(get_current_staff)):
    valid_statuses = ["PENDING", "CONFIRMED", "PREPARING", "READY", "OUT_FOR_DELIVERY", "SERVED", "DELIVERED", "PICKED_UP", "CANCELLED"]
    if data.status not in valid_statuses:
        raise HTTPException(status_code=400, detail="Invalid status")

    result = await db.orders.update_one(
        {"id": order_id, "tenant_id": current_user["tenant_id"]},
        {"$set": {"status": data.status, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"message": f"Order status updated to {data.status}", "success": True}

@router.patch("/{order_id}/assign-waiter")
async def assign_waiter(order_id: str, waiter_id: str = Query(...), current_user=Depends(get_current_admin)):
    await db.orders.update_one(
        {"id": order_id, "tenant_id": current_user["tenant_id"]},
        {"$set": {"assigned_waiter_id": waiter_id, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    return {"message": "Waiter assigned", "success": True}

@router.patch("/{order_id}/assign-delivery")
async def assign_delivery(order_id: str, agent_id: str = Query(...), current_user=Depends(get_current_admin)):
    await db.orders.update_one(
        {"id": order_id, "tenant_id": current_user["tenant_id"]},
        {"$set": {"delivery_agent_id": agent_id, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    return {"message": "Delivery agent assigned", "success": True}
