from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, timezone
from ..config.database import db
from ..middleware.auth import get_current_admin, get_current_user, get_current_super_admin
from ..services.auth_service import generate_id
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/templates", tags=["Templates"])

class TemplateCreate(BaseModel):
    name: str
    slug: str
    description: Optional[str] = ""
    preview_image_url: Optional[str] = None
    config: dict = {}
    color_presets: list = []

@router.get("/")
async def list_templates():
    templates = await db.layout_templates.find({"is_active": True}, {"_id": 0}).sort("sort_order", 1).to_list(50)
    return templates

@router.get("/{template_id}")
async def get_template(template_id: str):
    t = await db.layout_templates.find_one({"id": template_id}, {"_id": 0})
    if not t:
        raise HTTPException(status_code=404, detail="Template not found")
    return t

@router.post("/")
async def create_template(data: TemplateCreate, current_user=Depends(get_current_super_admin)):
    template = {
        "id": generate_id(),
        "name": data.name,
        "slug": data.slug,
        "description": data.description,
        "preview_image_url": data.preview_image_url,
        "config": data.config,
        "color_presets": data.color_presets,
        "is_active": True,
        "sort_order": 0,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.layout_templates.insert_one(template)
    template.pop("_id", None)
    return template

@router.patch("/{template_id}")
async def update_template(template_id: str, data: dict, current_user=Depends(get_current_super_admin)):
    data.pop("id", None)
    data.pop("_id", None)
    await db.layout_templates.update_one({"id": template_id}, {"$set": data})
    t = await db.layout_templates.find_one({"id": template_id}, {"_id": 0})
    return t

@router.delete("/{template_id}")
async def delete_template(template_id: str, current_user=Depends(get_current_super_admin)):
    await db.layout_templates.delete_one({"id": template_id})
    return {"message": "Template deleted", "success": True}

@router.post("/select/{template_id}")
async def select_template(template_id: str, current_user=Depends(get_current_admin)):
    t = await db.layout_templates.find_one({"id": template_id}, {"_id": 0})
    if not t:
        raise HTTPException(status_code=404, detail="Template not found")
    await db.tenants.update_one(
        {"id": current_user["tenant_id"]},
        {"$set": {"layout_template_id": template_id, "layout_template_slug": t["slug"]}}
    )
    return {"message": f"Template '{t['name']}' activated", "success": True}
