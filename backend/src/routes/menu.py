from fastapi import APIRouter, HTTPException, Depends, Query
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, timezone
from ..config.database import db
from ..middleware.auth import get_current_admin
from ..services.auth_service import generate_id
import json
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/menu", tags=["Menu Management"])

class CategoryCreate(BaseModel):
    name: str
    description: Optional[str] = ""
    sort_order: int = 0

class ItemCreate(BaseModel):
    name: str
    description: Optional[str] = ""
    category_id: str
    base_price: int
    fulfillment_types: List[str] = ["dine_in", "takeout", "delivery"]
    is_veg: bool = False
    is_available: bool = True
    preparation_mins: int = 15
    image_url: Optional[str] = None

class ItemUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category_id: Optional[str] = None
    base_price: Optional[int] = None
    fulfillment_types: Optional[List[str]] = None
    is_veg: Optional[bool] = None
    is_available: Optional[bool] = None
    preparation_mins: Optional[int] = None
    image_url: Optional[str] = None

@router.get("/categories")
async def list_categories(current_user=Depends(get_current_admin)):
    cats = await db.menu_categories.find(
        {"tenant_id": current_user["tenant_id"]}, {"_id": 0}
    ).sort("sort_order", 1).to_list(500)
    return cats

@router.post("/categories")
async def create_category(data: CategoryCreate, current_user=Depends(get_current_admin)):
    cat = {
        "id": generate_id(),
        "tenant_id": current_user["tenant_id"],
        "name": data.name,
        "description": data.description,
        "sort_order": data.sort_order,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.menu_categories.insert_one(cat)
    cat.pop("_id", None)
    return cat

@router.delete("/categories/{category_id}")
async def delete_category(category_id: str, current_user=Depends(get_current_admin)):
    await db.menu_categories.delete_one({"id": category_id, "tenant_id": current_user["tenant_id"]})
    return {"message": "Category deleted", "success": True}

@router.get("/items")
async def list_items(category_id: Optional[str] = Query(None), current_user=Depends(get_current_admin)):
    query = {"tenant_id": current_user["tenant_id"]}
    if category_id:
        query["category_id"] = category_id
    items = await db.menu_items.find(query, {"_id": 0}).sort("sort_order", 1).to_list(1000)
    return items

@router.post("/items")
async def create_item(data: ItemCreate, current_user=Depends(get_current_admin)):
    item = {
        "id": generate_id(),
        "tenant_id": current_user["tenant_id"],
        "name": data.name,
        "description": data.description,
        "category_id": data.category_id,
        "base_price": data.base_price,
        "fulfillment_types": data.fulfillment_types,
        "is_veg": data.is_veg,
        "is_available": data.is_available,
        "preparation_mins": data.preparation_mins,
        "image_url": data.image_url,
        "sort_order": 0,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.menu_items.insert_one(item)
    item.pop("_id", None)
    return item

@router.patch("/items/{item_id}")
async def update_item(item_id: str, data: ItemUpdate, current_user=Depends(get_current_admin)):
    update_data = {k: v for k, v in data.model_dump(exclude_unset=True).items()}
    if not update_data:
        raise HTTPException(status_code=400, detail="No data to update")
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    result = await db.menu_items.update_one(
        {"id": item_id, "tenant_id": current_user["tenant_id"]},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Item not found")
    item = await db.menu_items.find_one({"id": item_id}, {"_id": 0})
    return item

@router.delete("/items/{item_id}")
async def delete_item(item_id: str, current_user=Depends(get_current_admin)):
    await db.menu_items.delete_one({"id": item_id, "tenant_id": current_user["tenant_id"]})
    return {"message": "Item deleted", "success": True}

@router.get("/public/{tenant_slug}")
async def get_public_menu(tenant_slug: str, mode: Optional[str] = Query("dine_in")):
    tenant = await db.tenants.find_one({"slug": tenant_slug}, {"_id": 0})
    if not tenant:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    items = await db.menu_items.find(
        {"tenant_id": tenant["id"], "is_available": True}, {"_id": 0}
    ).to_list(1000)

    if mode:
        items = [i for i in items if mode in i.get("fulfillment_types", [])]

    categories = await db.menu_categories.find(
        {"tenant_id": tenant["id"]}, {"_id": 0}
    ).sort("sort_order", 1).to_list(500)

    return {"categories": categories, "items": items, "tenant": tenant.get("business_name")}
