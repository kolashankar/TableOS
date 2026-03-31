from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update as sql_update
from typing import List
import secrets
import json
from datetime import datetime, timedelta, timezone
import logging

from ..config.database import get_db
from ..middleware.auth import get_current_admin, get_current_user
from ..models.user import User
from ..models.orders import Order, OrderItem, OrderStatusHistory, OrderStatus
from ..models.menu import MenuItem
from ..models.tenant import Tenant
from ..schemas.order import OrderCreate, OrderResponse, OrderItemResponse
from ..schemas.auth import MessageResponse
from ..services.otp_service import otp_service

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/orders", tags=["Orders"])

def generate_order_number() -> str:
    """Generate unique order number"""
    return f"ORD-{secrets.randbelow(10000):04d}"

@router.post("/", response_model=OrderResponse)
async def create_order(
    data: OrderCreate,
    tenant_slug: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Create new order (all types: dine-in, takeout, delivery)"""
    
    # Get tenant
    tenant_result = await db.execute(
        select(Tenant).filter(Tenant.slug == tenant_slug)
    )
    tenant = tenant_result.scalar_one_or_none()
    
    if not tenant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    
    # Calculate order totals
    subtotal = 0
    order_items_data = []
    
    for item_data in data.items:
        # Get menu item
        item_result = await db.execute(
            select(MenuItem).filter(MenuItem.id == item_data.menu_item_id)
        )
        menu_item = item_result.scalar_one_or_none()
        
        if not menu_item:
            raise HTTPException(status_code=404, detail=f"Menu item {item_data.menu_item_id} not found")
        
        item_total = menu_item.base_price * item_data.quantity
        subtotal += item_total
        
        order_items_data.append({
            "menu_item_id": menu_item.id,
            "name": menu_item.name,
            "quantity": item_data.quantity,
            "unit_price": menu_item.base_price,
            "total_price": item_total,
            "notes": item_data.notes
        })
    
    # Calculate tax
    tax_amount = int(subtotal * tenant.tax_rate) if tenant.tax_rate else 0
    total_amount = subtotal + tax_amount
    
    # Create order
    order = Order(
        tenant_id=tenant.id,
        order_number=generate_order_number(),
        customer_id=current_user.id if current_user.role.value == "CUSTOMER" else None,
        guest_name=data.guest_name,
        guest_phone=data.guest_phone,
        type=data.type,
        status=OrderStatus.PENDING,
        table_id=data.table_id,
        delivery_address=json.dumps(data.delivery_address) if data.delivery_address else None,
        subtotal=subtotal,
        tax_amount=tax_amount,
        total_amount=total_amount,
        payment_method=data.payment_method,
        special_instructions=data.special_instructions
    )
    
    # Generate OTP for dine-in orders
    if data.type == "DINE_IN":
        order.serve_otp = str(secrets.randbelow(9000) + 1000)
        order.serve_otp_expiry = datetime.now(timezone.utc) + timedelta(hours=2)
        
        # Send OTP via SMS (mocked)
        if data.guest_phone:
            await otp_service.send_order_sms(
                data.guest_phone,
                f"Your order {order.order_number} OTP: {order.serve_otp}"
            )
    
    db.add(order)
    await db.flush()
    
    # Create order items
    for item_data in order_items_data:
        order_item = OrderItem(order_id=order.id, **item_data)
        db.add(order_item)
    
    # Create status history
    history = OrderStatusHistory(
        order_id=order.id,
        status="PENDING",
        note="Order placed"
    )
    db.add(history)
    
    await db.commit()
    await db.refresh(order)
    
    logger.info(f"✅ Order created: {order.order_number} ({data.type})")
    
    return OrderResponse.model_validate(order)

@router.get("/", response_model=List[OrderResponse])
async def list_orders(
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """List all orders for tenant"""
    result = await db.execute(
        select(Order)
        .filter(Order.tenant_id == current_user.tenant_id)
        .order_by(Order.created_at.desc())
        .limit(50)
    )
    orders = result.scalars().all()
    return [OrderResponse.model_validate(o) for o in orders]

@router.get("/{order_id}", response_model=OrderResponse)
async def get_order(
    order_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get order details"""
    result = await db.execute(
        select(Order).filter(Order.id == order_id)
    )
    order = result.scalar_one_or_none()
    
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    return OrderResponse.model_validate(order)

@router.patch("/{order_id}/status")
async def update_order_status(
    order_id: str,
    status: OrderStatus,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """Update order status"""
    
    await db.execute(
        sql_update(Order)
        .where(
            Order.id == order_id,
            Order.tenant_id == current_user.tenant_id
        )
        .values(status=status)
    )
    
    # Add to history
    history = OrderStatusHistory(
        order_id=order_id,
        status=status.value,
        note=f"Status updated to {status.value}",
        changed_by=current_user.id
    )
    db.add(history)
    
    await db.commit()
    
    logger.info(f"✅ Order {order_id} status updated to {status.value}")
    
    return MessageResponse(message=f"Order status updated to {status.value}")

@router.post("/{order_id}/verify-otp")
async def verify_serve_otp(
    order_id: str,
    otp: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Verify OTP for dine-in order (waiter marks as served)"""
    
    result = await db.execute(
        select(Order).filter(Order.id == order_id)
    )
    order = result.scalar_one_or_none()
    
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if order.serve_otp != otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")
    
    if order.serve_otp_expiry < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="OTP expired")
    
    # Mark as served
    await db.execute(
        sql_update(Order)
        .where(Order.id == order_id)
        .values(status=OrderStatus.SERVED, serve_otp=None)
    )
    await db.commit()
    
    logger.info(f"✅ Order {order.order_number} marked as SERVED")
    
    return MessageResponse(message="Order marked as served!")