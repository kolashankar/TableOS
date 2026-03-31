from fastapi import APIRouter, HTTPException, Depends, Query
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, timezone
from ..config.database import db
from ..middleware.auth import get_current_admin, get_current_user
from ..services.auth_service import generate_id
import logging

logger = logging.getLogger(__name__)

loyalty_router = APIRouter(prefix="/loyalty", tags=["Loyalty"])
coupon_router = APIRouter(prefix="/coupons", tags=["Coupons"])
review_router = APIRouter(prefix="/reviews", tags=["Reviews"])

# ── LOYALTY ──

@loyalty_router.get("/account")
async def get_loyalty_account(current_user=Depends(get_current_user)):
    acc = await db.loyalty_accounts.find_one({"user_id": current_user["id"]}, {"_id": 0})
    if not acc:
        acc = {
            "id": generate_id(), "user_id": current_user["id"],
            "tenant_id": current_user.get("tenant_id"), "points": 0,
            "lifetime_points": 0, "tier": "bronze",
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        await db.loyalty_accounts.insert_one(acc)
        acc.pop("_id", None)
    return acc

@loyalty_router.get("/transactions")
async def get_loyalty_transactions(current_user=Depends(get_current_user)):
    acc = await db.loyalty_accounts.find_one({"user_id": current_user["id"]}, {"_id": 0})
    if not acc:
        return []
    txns = await db.loyalty_transactions.find({"account_id": acc["id"]}, {"_id": 0}).sort("created_at", -1).to_list(50)
    return txns

@loyalty_router.post("/earn")
async def earn_points(order_id: str, current_user=Depends(get_current_user)):
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    acc = await db.loyalty_accounts.find_one({"user_id": current_user["id"]}, {"_id": 0})
    if not acc:
        acc = {"id": generate_id(), "user_id": current_user["id"], "tenant_id": current_user.get("tenant_id"), "points": 0, "lifetime_points": 0, "tier": "bronze", "created_at": datetime.now(timezone.utc).isoformat()}
        await db.loyalty_accounts.insert_one(acc)
        acc.pop("_id", None)

    points = order["total_amount"] // 1000  # 1 point per Rs 10
    await db.loyalty_accounts.update_one(
        {"id": acc["id"]},
        {"$inc": {"points": points, "lifetime_points": points}}
    )
    txn = {"id": generate_id(), "account_id": acc["id"], "points": points, "type": "earned", "order_id": order_id, "note": f"Earned from order {order.get('order_number','')}", "created_at": datetime.now(timezone.utc).isoformat()}
    await db.loyalty_transactions.insert_one(txn)

    # Update tier
    updated = await db.loyalty_accounts.find_one({"id": acc["id"]}, {"_id": 0})
    lp = updated.get("lifetime_points", 0)
    tier = "bronze"
    if lp > 5000: tier = "platinum"
    elif lp > 2000: tier = "gold"
    elif lp > 500: tier = "silver"
    await db.loyalty_accounts.update_one({"id": acc["id"]}, {"$set": {"tier": tier}})

    return {"points_earned": points, "total_points": updated["points"] + points, "tier": tier}

@loyalty_router.post("/redeem")
async def redeem_points(points: int = Query(...), current_user=Depends(get_current_user)):
    acc = await db.loyalty_accounts.find_one({"user_id": current_user["id"]}, {"_id": 0})
    if not acc or acc["points"] < points:
        raise HTTPException(status_code=400, detail="Insufficient points")
    discount = points * 10  # 100 points = Rs 10 = 1000 paise
    await db.loyalty_accounts.update_one({"id": acc["id"]}, {"$inc": {"points": -points}})
    txn = {"id": generate_id(), "account_id": acc["id"], "points": -points, "type": "redeemed", "note": f"Redeemed {points} points for Rs {discount // 100} off", "created_at": datetime.now(timezone.utc).isoformat()}
    await db.loyalty_transactions.insert_one(txn)
    return {"redeemed_points": points, "discount_amount": discount, "remaining_points": acc["points"] - points}

@loyalty_router.get("/rules")
async def get_loyalty_rules(current_user=Depends(get_current_admin)):
    rules = await db.loyalty_rules.find({"tenant_id": current_user["tenant_id"]}, {"_id": 0}).to_list(20)
    return rules

@loyalty_router.post("/rules")
async def create_loyalty_rule(data: dict, current_user=Depends(get_current_admin)):
    rule = {"id": generate_id(), "tenant_id": current_user["tenant_id"], "name": data.get("name",""), "type": data.get("type","points_per_rupee"), "config": data.get("config",{}), "is_active": True, "created_at": datetime.now(timezone.utc).isoformat()}
    await db.loyalty_rules.insert_one(rule)
    rule.pop("_id", None)
    return rule

# ── COUPONS ──

@coupon_router.get("/")
async def list_coupons(current_user=Depends(get_current_admin)):
    coupons = await db.coupons.find({"tenant_id": current_user["tenant_id"]}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return coupons

@coupon_router.post("/")
async def create_coupon(data: dict, current_user=Depends(get_current_admin)):
    coupon = {
        "id": generate_id(), "tenant_id": current_user["tenant_id"],
        "code": data.get("code","").upper(), "type": data.get("type","percentage"),
        "value": data.get("value", 10), "min_order_amount": data.get("min_order_amount", 0),
        "max_discount": data.get("max_discount"), "usage_limit": data.get("usage_limit"),
        "usage_count": 0, "per_user_limit": data.get("per_user_limit", 1),
        "valid_from": data.get("valid_from", datetime.now(timezone.utc).isoformat()),
        "valid_to": data.get("valid_to"), "applicable_modes": data.get("applicable_modes", ["dine_in","takeout","delivery"]),
        "is_active": True, "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.coupons.insert_one(coupon)
    coupon.pop("_id", None)
    return coupon

@coupon_router.get("/validate/{code}")
async def validate_coupon(code: str, tenant_slug: str = Query(...), order_total: int = Query(0)):
    tenant = await db.tenants.find_one({"slug": tenant_slug}, {"_id": 0})
    if not tenant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    coupon = await db.coupons.find_one({"tenant_id": tenant["id"], "code": code.upper(), "is_active": True}, {"_id": 0})
    if not coupon:
        raise HTTPException(status_code=404, detail="Invalid coupon code")
    if coupon.get("usage_limit") and coupon["usage_count"] >= coupon["usage_limit"]:
        raise HTTPException(status_code=400, detail="Coupon usage limit reached")
    if coupon.get("min_order_amount", 0) > order_total:
        raise HTTPException(status_code=400, detail=f"Minimum order of Rs {coupon['min_order_amount'] // 100} required")

    discount = 0
    if coupon["type"] == "percentage":
        discount = int(order_total * coupon["value"] / 100)
        if coupon.get("max_discount"):
            discount = min(discount, coupon["max_discount"])
    elif coupon["type"] == "flat":
        discount = int(coupon["value"])
    elif coupon["type"] == "free_delivery":
        discount = 0  # handled at checkout

    return {"valid": True, "discount": discount, "type": coupon["type"], "code": coupon["code"]}

@coupon_router.delete("/{coupon_id}")
async def delete_coupon(coupon_id: str, current_user=Depends(get_current_admin)):
    await db.coupons.delete_one({"id": coupon_id, "tenant_id": current_user["tenant_id"]})
    return {"message": "Coupon deleted", "success": True}

# ── REVIEWS ──

@review_router.get("/{tenant_slug}")
async def get_reviews(tenant_slug: str):
    tenant = await db.tenants.find_one({"slug": tenant_slug}, {"_id": 0})
    if not tenant:
        return []
    reviews = await db.reviews.find({"tenant_id": tenant["id"], "is_published": True}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return reviews

@review_router.post("/")
async def create_review(data: dict, current_user=Depends(get_current_user)):
    review = {
        "id": generate_id(), "tenant_id": current_user.get("tenant_id"),
        "user_id": current_user["id"], "user_name": current_user["name"],
        "order_id": data.get("order_id"), "overall_rating": data.get("overall_rating", 5),
        "food_rating": data.get("food_rating"), "service_rating": data.get("service_rating"),
        "delivery_rating": data.get("delivery_rating"), "comment": data.get("comment",""),
        "admin_reply": None, "is_published": True, "ai_sentiment": None,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.reviews.insert_one(review)
    review.pop("_id", None)
    return review

@review_router.get("/admin/list")
async def admin_list_reviews(current_user=Depends(get_current_admin)):
    reviews = await db.reviews.find({"tenant_id": current_user["tenant_id"]}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return reviews

@review_router.patch("/admin/{review_id}/reply")
async def admin_reply_review(review_id: str, data: dict, current_user=Depends(get_current_admin)):
    await db.reviews.update_one({"id": review_id, "tenant_id": current_user["tenant_id"]}, {"$set": {"admin_reply": data.get("reply","")}})
    return {"message": "Reply posted", "success": True}
