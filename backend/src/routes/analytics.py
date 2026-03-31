# Phase 10: AI Features & Phase 12: Analytics
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from datetime import datetime, timedelta, timezone
import logging

from ..config.database import get_db
from ..middleware.auth import get_current_admin
from ..models.user import User
from ..models.orders import Order
from ..models.menu import MenuItem
from ..schemas.advanced import AnalyticsResponse

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/analytics", tags=["Analytics & AI"])

@router.get("/dashboard")
async def get_analytics_dashboard(
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """Get analytics dashboard data"""
    
    # Date ranges
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    week_start = now - timedelta(days=7)
    month_start = now - timedelta(days=30)
    
    # Today's orders
    today_orders = await db.scalar(
        select(func.count(Order.id)).filter(
            Order.tenant_id == current_user.tenant_id,
            Order.created_at >= today_start
        )
    )
    
    # Today's revenue
    today_revenue = await db.scalar(
        select(func.sum(Order.total_amount)).filter(
            Order.tenant_id == current_user.tenant_id,
            Order.created_at >= today_start,
            Order.payment_status == "PAID"
        )
    ) or 0
    
    # Week's orders
    week_orders = await db.scalar(
        select(func.count(Order.id)).filter(
            Order.tenant_id == current_user.tenant_id,
            Order.created_at >= week_start
        )
    )
    
    # Month's revenue
    month_revenue = await db.scalar(
        select(func.sum(Order.total_amount)).filter(
            Order.tenant_id == current_user.tenant_id,
            Order.created_at >= month_start,
            Order.payment_status == "PAID"
        )
    ) or 0
    
    # Average order value
    avg_order_value = month_revenue // week_orders if week_orders > 0 else 0
    
    # Order type breakdown
    from ..models.orders import OrderType
    order_types = {}
    for order_type in [OrderType.DINE_IN, OrderType.TAKEOUT, OrderType.DELIVERY]:
        count = await db.scalar(
            select(func.count(Order.id)).filter(
                Order.tenant_id == current_user.tenant_id,
                Order.type == order_type,
                Order.created_at >= month_start
            )
        )
        order_types[order_type.value] = count or 0
    
    logger.info(f"📊 Analytics fetched for tenant {current_user.tenant_id}")
    
    return {
        "today": {
            "orders": today_orders or 0,
            "revenue": today_revenue
        },
        "week": {
            "orders": week_orders or 0
        },
        "month": {
            "revenue": month_revenue,
            "avg_order_value": avg_order_value
        },
        "order_types": order_types,
        "insights": {
            "message": "🚀 Your business is growing! Keep up the great work.",
            "suggestion": "Consider adding lunch specials to boost weekday orders."
        }
    }

@router.get("/top-items")
async def get_top_items(
    limit: int = 10,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """Get top selling items"""
    from ..models.orders import OrderItem
    
    # Get top items by quantity sold
    result = await db.execute(
        select(
            MenuItem.id,
            MenuItem.name,
            func.sum(OrderItem.quantity).label('total_sold'),
            func.sum(OrderItem.total_price).label('total_revenue')
        )
        .join(OrderItem, OrderItem.menu_item_id == MenuItem.id)
        .join(Order, Order.id == OrderItem.order_id)
        .filter(
            MenuItem.tenant_id == current_user.tenant_id,
            Order.created_at >= datetime.now(timezone.utc) - timedelta(days=30)
        )
        .group_by(MenuItem.id, MenuItem.name)
        .order_by(desc('total_sold'))
        .limit(limit)
    )
    
    items = []
    for row in result:
        items.append({
            "id": row.id,
            "name": row.name,
            "total_sold": row.total_sold or 0,
            "total_revenue": row.total_revenue or 0
        })
    
    return items

@router.get("/ai-insights")
async def get_ai_insights(
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """AI-generated insights (mock implementation)"""
    
    # In production, this would call OpenAI GPT-4o
    # For now, return mock insights
    
    insights = {
        "summary": "🎯 Weekly Performance Summary",
        "highlights": [
            "Orders increased by 15% compared to last week",
            "Your top item 'Chicken Biryani' accounts for 25% of revenue",
            "Peak hours are 7-9 PM on weekends"
        ],
        "recommendations": [
            "💡 Consider offering lunch combos (12-2 PM) to boost weekday sales",
            "💡 Your delivery orders are growing - optimize packaging",
            "💡 Customer reviews mention quick service - great job!"
        ],
        "forecast": {
            "next_week_orders": "Expected 20-25% increase due to upcoming holiday",
            "suggestion": "Stock up on popular items and add seasonal specials"
        }
    }
    
    logger.info(f"🤖 AI insights generated (mock)")
    
    return insights