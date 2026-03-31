from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, update, delete
from typing import List, Optional
from datetime import datetime, timezone
import logging

from ..config.database import get_db
from ..middleware.auth import get_current_super_admin
from ..models.user import User, Role
from ..models.tenant import Tenant, Plan, LayoutTemplate
from ..schemas.tenant import TenantResponse, PlanResponse, LayoutTemplateResponse
from ..schemas.auth import MessageResponse

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/superadmin", tags=["Super Admin"])

@router.get("/dashboard/stats")
async def get_dashboard_stats(
    current_user: User = Depends(get_current_super_admin),
    db: AsyncSession = Depends(get_db)
):
    """Get super admin dashboard statistics"""
    
    # Total tenants
    total_tenants = await db.scalar(select(func.count(Tenant.id)))
    
    # Active tenants
    active_tenants = await db.scalar(
        select(func.count(Tenant.id)).filter(Tenant.status == "active")
    )
    
    # Total users
    total_users = await db.scalar(select(func.count(User.id)))
    
    return {
        "total_tenants": total_tenants or 0,
        "active_tenants": active_tenants or 0,
        "onboarding_tenants": (total_tenants or 0) - (active_tenants or 0),
        "total_users": total_users or 0,
        "mrr": 0,  # Mock for now
        "total_orders_today": 0
    }

@router.get("/tenants", response_model=List[TenantResponse])
async def list_tenants(
    status: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    current_user: User = Depends(get_current_super_admin),
    db: AsyncSession = Depends(get_db)
):
    """List all tenants with filters"""
    
    query = select(Tenant)
    
    if status:
        query = query.filter(Tenant.status == status)
    
    if search:
        query = query.filter(
            (Tenant.business_name.ilike(f"%{search}%")) |
            (Tenant.email.ilike(f"%{search}%"))
        )
    
    result = await db.execute(query.order_by(Tenant.created_at.desc()))
    tenants = result.scalars().all()
    
    return [TenantResponse.model_validate(t) for t in tenants]

@router.get("/tenants/{tenant_id}", response_model=TenantResponse)
async def get_tenant(
    tenant_id: str,
    current_user: User = Depends(get_current_super_admin),
    db: AsyncSession = Depends(get_db)
):
    """Get tenant details"""
    
    result = await db.execute(select(Tenant).filter(Tenant.id == tenant_id))
    tenant = result.scalar_one_or_none()
    
    if not tenant:
        raise HTTPException(status_code=404, detail="Tenant not found")
    
    return TenantResponse.model_validate(tenant)

@router.patch("/tenants/{tenant_id}/status")
async def update_tenant_status(
    tenant_id: str,
    status: str,
    current_user: User = Depends(get_current_super_admin),
    db: AsyncSession = Depends(get_db)
):
    """Update tenant status"""
    
    await db.execute(
        update(Tenant)
        .where(Tenant.id == tenant_id)
        .values(status=status)
    )
    await db.commit()
    
    return MessageResponse(message=f"Tenant status updated to {status}")

@router.get("/plans", response_model=List[PlanResponse])
async def list_plans(
    current_user: User = Depends(get_current_super_admin),
    db: AsyncSession = Depends(get_db)
):
    """List all subscription plans"""
    
    result = await db.execute(select(Plan).filter(Plan.is_active == True))
    plans = result.scalars().all()
    
    return [PlanResponse.model_validate(p) for p in plans]

@router.get("/templates", response_model=List[LayoutTemplateResponse])
async def list_templates(
    current_user: User = Depends(get_current_super_admin),
    db: AsyncSession = Depends(get_db)
):
    """List all layout templates"""
    
    result = await db.execute(
        select(LayoutTemplate)
        .filter(LayoutTemplate.is_active == True)
        .order_by(LayoutTemplate.sort_order)
    )
    templates = result.scalars().all()
    
    return [LayoutTemplateResponse.model_validate(t) for t in templates]