# Order Schemas
from pydantic import BaseModel
from typing import Optional, List, Dict
from datetime import datetime
from ..models.orders import OrderType, OrderStatus, PaymentStatus

class OrderItemCreate(BaseModel):
    menu_item_id: str
    quantity: int
    variant_id: Optional[str] = None
    notes: Optional[str] = None

class OrderCreate(BaseModel):
    type: OrderType
    items: List[OrderItemCreate]
    table_id: Optional[str] = None
    guest_name: Optional[str] = None
    guest_phone: Optional[str] = None
    delivery_address: Optional[Dict] = None
    special_instructions: Optional[str] = None
    payment_method: str = "cash"

class OrderItemResponse(BaseModel):
    id: str
    name: str
    quantity: int
    unit_price: int
    total_price: int
    
    model_config = {"from_attributes": True}

class OrderResponse(BaseModel):
    id: str
    order_number: str
    type: OrderType
    status: OrderStatus
    subtotal: int
    tax_amount: int
    total_amount: int
    payment_status: PaymentStatus
    created_at: datetime
    
    model_config = {"from_attributes": True}