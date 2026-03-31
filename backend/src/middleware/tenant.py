from fastapi import Request, HTTPException, Header
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from ..models.tenant import Tenant
from typing import Optional
import logging

logger = logging.getLogger(__name__)

async def get_tenant_from_header(
    x_tenant_slug: Optional[str] = Header(None),
    db: AsyncSession = None
) -> Optional[Tenant]:
    """Resolve tenant from header"""
    if not x_tenant_slug:
        return None
    
    result = await db.execute(
        select(Tenant).filter(Tenant.slug == x_tenant_slug, Tenant.status != "churned")
    )
    tenant = result.scalar_one_or_none()
    
    if not tenant:
        raise HTTPException(status_code=404, detail=f"Tenant not found: {x_tenant_slug}")
    
    return tenant