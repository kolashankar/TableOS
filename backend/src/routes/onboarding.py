from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Optional, Dict, List
import logging
import uuid

from ..config.database import get_db
from ..middleware.auth import get_current_user, get_current_admin
from ..models.user import User
from ..models.tenant import Tenant, Plan, LayoutTemplate
from ..schemas.tenant import TenantCreate, TenantUpdate, TenantResponse, PlanResponse, LayoutTemplateResponse
from ..schemas.auth import MessageResponse

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/onboarding", tags=["Onboarding"])

@router.get("/plans", response_model=List[PlanResponse])
async def get_available_plans(db: AsyncSession = Depends(get_db)):
    """Get available subscription plans"""
    result = await db.execute(select(Plan).filter(Plan.is_active == True))
    plans = result.scalars().all()
    return [PlanResponse.model_validate(p) for p in plans]

@router.get("/templates", response_model=List[LayoutTemplateResponse])
async def get_available_templates(db: AsyncSession = Depends(get_db)):
    """Get available layout templates"""
    result = await db.execute(
        select(LayoutTemplate)
        .filter(LayoutTemplate.is_active == True)
        .order_by(LayoutTemplate.sort_order)
    )
    templates = result.scalars().all()
    return [LayoutTemplateResponse.model_validate(t) for t in templates]

@router.post("/tenant", response_model=TenantResponse)
async def create_tenant(
    data: TenantCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Create new tenant (Step 2 of onboarding)"""
    
    # Check if slug is available
    existing = await db.execute(select(Tenant).filter(Tenant.slug == data.slug))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Slug already taken")
    
    # Create tenant
    tenant = Tenant(
        slug=data.slug,
        business_name=data.business_name,
        business_type=data.business_type,
        email=data.email,
        phone=data.phone,
        status="onboarding"
    )
    db.add(tenant)
    await db.commit()
    await db.refresh(tenant)
    
    # Update user with tenant_id
    from sqlalchemy import update as sql_update
    await db.execute(
        sql_update(User)
        .where(User.id == current_user.id)
        .values(tenant_id=tenant.id)
    )
    await db.commit()
    
    logger.info(f"✅ Tenant created: {tenant.slug}")
    return TenantResponse.model_validate(tenant)

@router.patch("/tenant/{tenant_id}", response_model=TenantResponse)
async def update_tenant(
    tenant_id: str,
    data: TenantUpdate,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """Update tenant details (Steps 3-7 of onboarding)"""
    
    result = await db.execute(select(Tenant).filter(Tenant.id == tenant_id))
    tenant = result.scalar_one_or_none()
    
    if not tenant:
        raise HTTPException(status_code=404, detail="Tenant not found")
    
    # Update fields
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(tenant, key, value)
    
    await db.commit()
    await db.refresh(tenant)
    
    logger.info(f"✅ Tenant updated: {tenant.slug}")
    return TenantResponse.model_validate(tenant)

@router.post("/tenant/{tenant_id}/complete")
async def complete_onboarding(
    tenant_id: str,
    plan_id: str,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """Complete onboarding and activate tenant (Step 8)"""
    
    from sqlalchemy import update as sql_update
    
    # Update tenant status to active
    await db.execute(
        sql_update(Tenant)
        .where(Tenant.id == tenant_id)
        .values(status="active", plan_id=plan_id)
    )
    await db.commit()
    
    logger.info(f"🎉 Tenant onboarding complete: {tenant_id}")
    return MessageResponse(message="Onboarding completed successfully!")

@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user)
):
    """Upload file (logo, banner) - Mock implementation"""
    
    # Mock file upload - in production, upload to R2/S3
    file_id = str(uuid.uuid4())
    file_url = f"/uploads/{file_id}_{file.filename}"
    
    logger.info(f"📤 [MOCK] File uploaded: {file.filename}")
    
    return {
        "success": True,
        "url": file_url,
        "filename": file.filename
    }