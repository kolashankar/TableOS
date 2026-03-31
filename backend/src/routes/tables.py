from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timezone
from ..config.database import db
from ..middleware.auth import get_current_admin
from ..services.auth_service import generate_id
import secrets
import qrcode
import io
import base64
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/tables", tags=["Tables"])

class TableCreate(BaseModel):
    name: str
    section: str = "Indoor"
    capacity: int = 4

@router.get("/")
async def list_tables(current_user=Depends(get_current_admin)):
    tables = await db.dining_tables.find(
        {"tenant_id": current_user["tenant_id"]}, {"_id": 0}
    ).sort("name", 1).to_list(200)
    return tables

@router.post("/")
async def create_table(data: TableCreate, current_user=Depends(get_current_admin)):
    qr_token = secrets.token_urlsafe(16)
    table = {
        "id": generate_id(),
        "tenant_id": current_user["tenant_id"],
        "name": data.name,
        "section": data.section,
        "capacity": data.capacity,
        "qr_token": qr_token,
        "status": "available",
        "is_active": True,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.dining_tables.insert_one(table)
    table.pop("_id", None)
    return table

@router.get("/{table_id}/qr")
async def get_table_qr(table_id: str, current_user=Depends(get_current_admin)):
    table = await db.dining_tables.find_one(
        {"id": table_id, "tenant_id": current_user["tenant_id"]}, {"_id": 0}
    )
    if not table:
        raise HTTPException(status_code=404, detail="Table not found")

    tenant = await db.tenants.find_one({"id": current_user["tenant_id"]}, {"_id": 0})
    qr_url = f"https://{tenant['slug']}.tableos.com/table/{table['qr_token']}"

    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(qr_url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")

    buffer = io.BytesIO()
    img.save(buffer, format="PNG")
    img_str = base64.b64encode(buffer.getvalue()).decode()

    return {
        "table_name": table["name"],
        "qr_url": qr_url,
        "qr_image": f"data:image/png;base64,{img_str}",
    }

@router.patch("/{table_id}/status")
async def update_table_status(table_id: str, status: str, current_user=Depends(get_current_admin)):
    await db.dining_tables.update_one(
        {"id": table_id, "tenant_id": current_user["tenant_id"]},
        {"$set": {"status": status}}
    )
    return {"message": f"Table status updated to {status}", "success": True}

@router.delete("/{table_id}")
async def delete_table(table_id: str, current_user=Depends(get_current_admin)):
    await db.dining_tables.delete_one({"id": table_id, "tenant_id": current_user["tenant_id"]})
    return {"message": "Table deleted", "success": True}
