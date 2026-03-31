from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from typing import List
import qrcode
import io
import base64
import secrets
import logging

from ..config.database import get_db
from ..middleware.auth import get_current_admin
from ..models.user import User
from ..models.tables import DiningTable
from pydantic import BaseModel
from datetime import datetime

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/tables", tags=["Tables"])

class TableCreate(BaseModel):
    name: str
    section: str = "Indoor"
    capacity: int = 4

class TableResponse(BaseModel):
    id: str
    name: str
    section: str
    capacity: int
    qr_token: str
    is_active: bool
    created_at: datetime
    
    model_config = {"from_attributes": True}

@router.get("/", response_model=List[TableResponse])
async def list_tables(
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """List all tables"""
    result = await db.execute(
        select(DiningTable)
        .filter(DiningTable.tenant_id == current_user.tenant_id)
        .order_by(DiningTable.name)
    )
    tables = result.scalars().all()
    return [TableResponse.model_validate(t) for t in tables]

@router.post("/", response_model=TableResponse)
async def create_table(
    data: TableCreate,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """Create new table with QR code"""
    
    # Generate unique QR token
    qr_token = secrets.token_urlsafe(16)
    
    table = DiningTable(
        tenant_id=current_user.tenant_id,
        name=data.name,
        section=data.section,
        capacity=data.capacity,
        qr_token=qr_token
    )
    db.add(table)
    await db.commit()
    await db.refresh(table)
    
    logger.info(f"✅ Table created: {table.name} with QR token")
    return TableResponse.model_validate(table)

@router.get("/{table_id}/qr")
async def get_table_qr(
    table_id: str,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """Generate QR code for table"""
    
    result = await db.execute(
        select(DiningTable).filter(
            DiningTable.id == table_id,
            DiningTable.tenant_id == current_user.tenant_id
        )
    )
    table = result.scalar_one_or_none()
    
    if not table:
        raise HTTPException(status_code=404, detail="Table not found")
    
    # Get tenant to build URL
    from ..models.tenant import Tenant
    tenant_result = await db.execute(
        select(Tenant).filter(Tenant.id == current_user.tenant_id)
    )
    tenant = tenant_result.scalar_one()
    
    # Generate QR code
    qr_url = f"https://{tenant.slug}.yoursaas.com/table/{table.qr_token}"
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(qr_url)
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="black", back_color="white")
    
    # Convert to base64
    buffer = io.BytesIO()
    img.save(buffer, format='PNG')
    img_str = base64.b64encode(buffer.getvalue()).decode()
    
    return {
        "table_name": table.name,
        "qr_url": qr_url,
        "qr_image": f"data:image/png;base64,{img_str}"
    }

@router.delete("/{table_id}")
async def delete_table(
    table_id: str,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """Delete table"""
    await db.execute(
        delete(DiningTable).where(
            DiningTable.id == table_id,
            DiningTable.tenant_id == current_user.tenant_id
        )
    )
    await db.commit()
    
    from ..schemas.auth import MessageResponse
    return MessageResponse(message="Table deleted")