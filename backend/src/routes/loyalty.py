# Phase 9: Loyalty & Coupons Routes
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List
from datetime import datetime, timezone
import logging

from ..config.database import get_db
from ..middleware.auth import get_current_admin, get_current_user
from ..models.user import User
from ..models.customer import LoyaltyAccount, LoyaltyTransaction, LoyaltyRule
from ..models.payments import Coupon
from ..models.reviews import Review
from ..schemas.advanced import (
    LoyaltyAccountResponse, CouponCreate, CouponResponse,
    ReviewCreate, ReviewResponse
)
from ..schemas.auth import MessageResponse

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/loyalty", tags=["Loyalty & Marketing"])

# Loyalty endpoints
@router.get("/account", response_model=LoyaltyAccountResponse)
async def get_loyalty_account(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get user's loyalty account"""
    result = await db.execute(
        select(LoyaltyAccount).filter(
            LoyaltyAccount.user_id == current_user.id,
            LoyaltyAccount.tenant_id == current_user.tenant_id
        )
    )
    account = result.scalar_one_or_none()
    
    if not account:
        # Create new account
        account = LoyaltyAccount(
            user_id=current_user.id,
            tenant_id=current_user.tenant_id,
            points=0,
            lifetime_points=0,
            tier="bronze"
        )
        db.add(account)
        await db.commit()
        await db.refresh(account)
    
    return LoyaltyAccountResponse.model_validate(account)

@router.post("/points/earn")
async def earn_points(
    order_id: str,
    points: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Earn loyalty points (called after order completion)"""
    # Get or create account
    result = await db.execute(
        select(LoyaltyAccount).filter(
            LoyaltyAccount.user_id == current_user.id,
            LoyaltyAccount.tenant_id == current_user.tenant_id
        )
    )
    account = result.scalar_one_or_none()
    
    if not account:
        account = LoyaltyAccount(
            user_id=current_user.id,
            tenant_id=current_user.tenant_id,
            points=0,
            lifetime_points=0
        )
        db.add(account)
        await db.flush()
    
    # Add points
    account.points += points
    account.lifetime_points += points
    
    # Update tier
    if account.lifetime_points >= 5000:
        account.tier = "platinum"
    elif account.lifetime_points >= 2000:
        account.tier = "gold"
    elif account.lifetime_points >= 500:
        account.tier = "silver"
    
    # Record transaction
    transaction = LoyaltyTransaction(
        account_id=account.id,
        points=points,
        type="earned",
        order_id=order_id,
        note=f"Earned from order"
    )
    db.add(transaction)
    
    await db.commit()
    
    logger.info(f"✅ User {current_user.id} earned {points} points (tier: {account.tier})")
    
    return {
        "success": True,
        "points_earned": points,
        "total_points": account.points,
        "tier": account.tier
    }

# Coupon endpoints
coupon_router = APIRouter(prefix="/coupons", tags=["Coupons"])

@coupon_router.get("/", response_model=List[CouponResponse])
async def list_coupons(
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """List all coupons"""
    result = await db.execute(
        select(Coupon).filter(Coupon.tenant_id == current_user.tenant_id)
    )
    coupons = result.scalars().all()
    return [CouponResponse.model_validate(c) for c in coupons]

@coupon_router.post("/", response_model=CouponResponse)
async def create_coupon(
    data: CouponCreate,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """Create coupon"""
    coupon = Coupon(
        tenant_id=current_user.tenant_id,
        **data.model_dump()
    )
    db.add(coupon)
    await db.commit()
    await db.refresh(coupon)
    
    logger.info(f"✅ Coupon created: {coupon.code}")
    return CouponResponse.model_validate(coupon)

@coupon_router.get("/validate/{code}")
async def validate_coupon(
    code: str,
    order_amount: int,
    tenant_id: str,
    db: AsyncSession = Depends(get_db)
):
    """Validate coupon code"""
    result = await db.execute(
        select(Coupon).filter(
            Coupon.code == code.upper(),
            Coupon.tenant_id == tenant_id,
            Coupon.is_active == True
        )
    )
    coupon = result.scalar_one_or_none()
    
    if not coupon:
        raise HTTPException(status_code=404, detail="Invalid coupon code")
    
    # Check validity
    now = datetime.now(timezone.utc)
    if now < coupon.valid_from or now > coupon.valid_to:
        raise HTTPException(status_code=400, detail="Coupon expired")
    
    if order_amount < coupon.min_order_amount:
        raise HTTPException(
            status_code=400,
            detail=f"Minimum order amount is ₹{coupon.min_order_amount/100}"
        )
    
    # Calculate discount
    discount = 0
    if coupon.type == "percentage":
        discount = int(order_amount * coupon.value / 100)
        if coupon.max_discount:
            discount = min(discount, coupon.max_discount)
    elif coupon.type == "flat":
        discount = int(coupon.value * 100)  # Convert to paise
    
    return {
        "valid": True,
        "code": coupon.code,
        "discount_amount": discount,
        "type": coupon.type
    }

# Reviews endpoints
review_router = APIRouter(prefix="/reviews", tags=["Reviews"])

@review_router.post("/", response_model=ReviewResponse)
async def create_review(
    data: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Submit review"""
    review = Review(
        tenant_id=current_user.tenant_id,
        user_id=current_user.id,
        **data.model_dump()
    )
    db.add(review)
    await db.commit()
    await db.refresh(review)
    
    logger.info(f"✅ Review submitted by {current_user.id}")
    return ReviewResponse.model_validate(review)

@review_router.get("/", response_model=List[ReviewResponse])
async def list_reviews(
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """List all reviews"""
    result = await db.execute(
        select(Review)
        .filter(Review.tenant_id == current_user.tenant_id)
        .order_by(Review.created_at.desc())
        .limit(50)
    )
    reviews = result.scalars().all()
    return [ReviewResponse.model_validate(r) for r in reviews]