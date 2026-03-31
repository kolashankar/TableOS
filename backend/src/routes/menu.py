from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update as sql_update, delete
from typing import List, Optional
import json
import logging

from ..config.database import get_db
from ..middleware.auth import get_current_admin
from ..models.user import User
from ..models.menu import MenuCategory, MenuItem
from ..schemas.menu import (
    MenuCategoryCreate, MenuCategoryResponse,
    MenuItemCreate, MenuItemUpdate, MenuItemResponse
)
from ..schemas.auth import MessageResponse

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/menu", tags=["Menu Management"])

# Categories
@router.get("/categories", response_model=List[MenuCategoryResponse])
async def list_categories(
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """List all menu categories"""
    result = await db.execute(
        select(MenuCategory)
        .filter(MenuCategory.tenant_id == current_user.tenant_id)
        .order_by(MenuCategory.sort_order)
    )
    categories = result.scalars().all()
    return [MenuCategoryResponse.model_validate(c) for c in categories]

@router.post("/categories", response_model=MenuCategoryResponse)
async def create_category(
    data: MenuCategoryCreate,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """Create menu category"""
    category = MenuCategory(
        tenant_id=current_user.tenant_id,
        **data.model_dump()
    )
    db.add(category)
    await db.commit()
    await db.refresh(category)
    logger.info(f"✅ Category created: {category.name}")
    return MenuCategoryResponse.model_validate(category)

@router.delete("/categories/{category_id}")
async def delete_category(
    category_id: str,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """Delete category"""
    await db.execute(
        delete(MenuCategory).where(
            MenuCategory.id == category_id,
            MenuCategory.tenant_id == current_user.tenant_id
        )
    )
    await db.commit()
    return MessageResponse(message="Category deleted")

# Menu Items
@router.get("/items", response_model=List[MenuItemResponse])
async def list_items(
    category_id: Optional[str] = Query(None),
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """List menu items"""
    query = select(MenuItem).filter(MenuItem.tenant_id == current_user.tenant_id)
    
    if category_id:
        query = query.filter(MenuItem.category_id == category_id)
    
    result = await db.execute(query.order_by(MenuItem.sort_order))
    items = result.scalars().all()
    return [MenuItemResponse.model_validate(i) for i in items]

@router.post("/items", response_model=MenuItemResponse)
async def create_item(
    data: MenuItemCreate,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """Create menu item with fulfillment types"""
    # SQLite doesn't support ARRAY, so store as JSON string
    item = MenuItem(
        tenant_id=current_user.tenant_id,
        name=data.name,
        description=data.description,
        category_id=data.category_id,
        base_price=data.base_price,
        fulfillment_types=json.dumps(data.fulfillment_types),  # Store as JSON string
        is_veg=data.is_veg,
        is_available=data.is_available,
        preparation_mins=data.preparation_mins
    )
    db.add(item)
    await db.commit()
    await db.refresh(item)
    logger.info(f"✅ Menu item created: {item.name} (fulfillment: {data.fulfillment_types})")
    return MenuItemResponse.model_validate(item)

@router.patch("/items/{item_id}", response_model=MenuItemResponse)
async def update_item(
    item_id: str,
    data: MenuItemUpdate,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """Update menu item"""
    result = await db.execute(
        select(MenuItem).filter(
            MenuItem.id == item_id,
            MenuItem.tenant_id == current_user.tenant_id
        )
    )
    item = result.scalar_one_or_none()
    
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    
    update_data = data.model_dump(exclude_unset=True)
    if 'fulfillment_types' in update_data:
        update_data['fulfillment_types'] = json.dumps(update_data['fulfillment_types'])
    
    for key, value in update_data.items():
        setattr(item, key, value)
    
    await db.commit()
    await db.refresh(item)
    return MenuItemResponse.model_validate(item)

@router.delete("/items/{item_id}")
async def delete_item(
    item_id: str,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """Delete menu item"""
    await db.execute(
        delete(MenuItem).where(
            MenuItem.id == item_id,
            MenuItem.tenant_id == current_user.tenant_id
        )
    )
    await db.commit()
    return MessageResponse(message="Item deleted")

# Public Menu API
@router.get("/public/{tenant_slug}", response_model=List[MenuItemResponse])
async def get_public_menu(
    tenant_slug: str,
    mode: Optional[str] = Query("dine_in"),
    db: AsyncSession = Depends(get_db)
):
    """Get public menu filtered by order mode"""
    from ..models.tenant import Tenant
    
    # Get tenant
    tenant_result = await db.execute(
        select(Tenant).filter(Tenant.slug == tenant_slug)
    )
    tenant = tenant_result.scalar_one_or_none()
    
    if not tenant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    
    # Get menu items
    result = await db.execute(
        select(MenuItem).filter(
            MenuItem.tenant_id == tenant.id,
            MenuItem.is_available == True
        )
    )
    items = result.scalars().all()
    
    # Filter by fulfillment type
    filtered_items = []
    for item in items:
        try:
            fulfillment = json.loads(item.fulfillment_types) if isinstance(item.fulfillment_types, str) else item.fulfillment_types
            if mode in fulfillment:
                filtered_items.append(item)
        except:
            filtered_items.append(item)
    
    return [MenuItemResponse.model_validate(i) for i in filtered_items]