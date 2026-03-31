from fastapi import APIRouter, Depends
from ..config.database import db
from ..middleware.auth import get_current_admin
from ..services.auth_service import generate_id
from datetime import datetime, timezone
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/loyalty", tags=["Loyalty"])
coupon_router = APIRouter(prefix="/coupons", tags=["Coupons"])
review_router = APIRouter(prefix="/reviews", tags=["Reviews"])

@router.get("/points")
async def get_loyalty_points(current_user=Depends(get_current_admin)):
    return {"points": 0, "tier": "bronze", "message": "Loyalty program coming soon"}

@coupon_router.get("/")
async def list_coupons(current_user=Depends(get_current_admin)):
    coupons = await db.coupons.find(
        {"tenant_id": current_user["tenant_id"]}, {"_id": 0}
    ).to_list(100)
    return coupons

@coupon_router.post("/")
async def create_coupon(data: dict, current_user=Depends(get_current_admin)):
    coupon = {
        "id": generate_id(),
        "tenant_id": current_user["tenant_id"],
        "code": data.get("code", ""),
        "discount_type": data.get("discount_type", "percentage"),
        "discount_value": data.get("discount_value", 10),
        "min_order_amount": data.get("min_order_amount", 0),
        "max_uses": data.get("max_uses", 100),
        "used_count": 0,
        "is_active": True,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.coupons.insert_one(coupon)
    coupon.pop("_id", None)
    return coupon

@review_router.get("/{tenant_slug}")
async def get_reviews(tenant_slug: str):
    tenant = await db.tenants.find_one({"slug": tenant_slug}, {"_id": 0})
    if not tenant:
        return []
    reviews = await db.reviews.find(
        {"tenant_id": tenant["id"]}, {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    return reviews
