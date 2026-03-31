"""Seed initial data for development"""
import asyncio
import sys
from pathlib import Path
from datetime import datetime, timedelta, timezone

sys.path.insert(0, str(Path(__file__).parent.parent))

from src.config.database import AsyncSessionLocal
from src.models.user import User, Role
from src.models.tenant import Plan, LayoutTemplate
from src.services.auth_service import hash_password
import logging
import json

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def seed_data():
    """Seed database with initial data"""
    async with AsyncSessionLocal() as db:
        logger.info("🌱 Seeding database...")
        
        # Create Super Admin
        super_admin = User(
            email="admin@tableos.com",
            name="Super Admin",
            phone="+919876543210",
            password_hash=hash_password("Admin@123"),
            role=Role.SUPER_ADMIN,
            is_active=True
        )
        db.add(super_admin)
        logger.info("✅ Created Super Admin (admin@tableos.com / Admin@123)")
        
        # Create Plans
        starter_plan = Plan(
            name="Starter",
            slug="starter",
            price_monthly=99900,  # ₹999
            price_yearly=999900,  # ₹9,999
            max_tables=10,
            max_menu_items=50,
            max_staff=3,
            max_orders_per_month=500,
            custom_domain_allowed=False,
            delivery_module_enabled=True,
            loyalty_module_enabled=False,
            ai_module_enabled=False,
            features={"basic_analytics": True, "qr_ordering": True}
        )
        
        professional_plan = Plan(
            name="Professional",
            slug="professional",
            price_monthly=249900,  # ₹2,499
            price_yearly=2499900,  # ₹24,999
            max_tables=50,
            max_menu_items=200,
            max_staff=10,
            max_orders_per_month=2000,
            custom_domain_allowed=True,
            delivery_module_enabled=True,
            loyalty_module_enabled=True,
            ai_module_enabled=False,
            features={"advanced_analytics": True, "qr_ordering": True, "loyalty": True}
        )
        
        enterprise_plan = Plan(
            name="Enterprise",
            slug="enterprise",
            price_monthly=499900,  # ₹4,999
            price_yearly=4999900,  # ₹49,999
            max_tables=999,
            max_menu_items=999,
            max_staff=50,
            max_orders_per_month=99999,
            custom_domain_allowed=True,
            delivery_module_enabled=True,
            loyalty_module_enabled=True,
            ai_module_enabled=True,
            whatsapp_enabled=True,
            analytics_retention_days=365,
            features={"all": True}
        )
        
        db.add_all([starter_plan, professional_plan, enterprise_plan])
        logger.info("✅ Created 3 subscription plans")
        
        # Create Layout Templates
        classic_template = LayoutTemplate(
            name="Classic Elegance",
            slug="classic",
            description="Warm and traditional restaurant layout with serif fonts and elegant spacing",
            preview_image_url="/assets/templates/classic-preview.jpg",
            thumbnail_url="/assets/templates/classic-thumb.jpg",
            config={
                "layout": "classic",
                "header_style": "centered",
                "menu_layout": "grid",
                "footer_style": "traditional"
            },
            color_presets=[
                {
                    "name": "Warm Spice",
                    "primary": "#8B4513",
                    "secondary": "#D2691E",
                    "accent": "#FFD700",
                    "background": "#FFF8DC",
                    "text": "#2C1810"
                },
                {
                    "name": "Dark Elegant",
                    "primary": "#1a1a1a",
                    "secondary": "#4a4a4a",
                    "accent": "#C0A062",
                    "background": "#f5f5f5",
                    "text": "#1a1a1a"
                }
            ],
            sort_order=1
        )
        
        modern_template = LayoutTemplate(
            name="Modern Minimal",
            slug="modern",
            description="Clean and contemporary design with sans-serif fonts and ample white space",
            preview_image_url="/assets/templates/modern-preview.jpg",
            thumbnail_url="/assets/templates/modern-thumb.jpg",
            config={
                "layout": "modern",
                "header_style": "split",
                "menu_layout": "masonry",
                "footer_style": "minimal"
            },
            color_presets=[
                {
                    "name": "Fresh Green",
                    "primary": "#10b981",
                    "secondary": "#059669",
                    "accent": "#34d399",
                    "background": "#ffffff",
                    "text": "#111827"
                },
                {
                    "name": "Minimal White",
                    "primary": "#3b82f6",
                    "secondary": "#2563eb",
                    "accent": "#60a5fa",
                    "background": "#ffffff",
                    "text": "#1f2937"
                }
            ],
            sort_order=2
        )
        
        cafe_template = LayoutTemplate(
            name="Cozy Café",
            slug="cafe",
            description="Friendly and inviting café aesthetic with playful typography",
            preview_image_url="/assets/templates/cafe-preview.jpg",
            thumbnail_url="/assets/templates/cafe-thumb.jpg",
            config={
                "layout": "cafe",
                "header_style": "banner",
                "menu_layout": "card",
                "footer_style": "friendly"
            },
            color_presets=[
                {
                    "name": "Coffee Vibes",
                    "primary": "#6F4E37",
                    "secondary": "#A67B5B",
                    "accent": "#FFB347",
                    "background": "#FFFEF0",
                    "text": "#2d2d2d"
                }
            ],
            sort_order=3
        )
        
        db.add_all([classic_template, modern_template, cafe_template])
        logger.info("✅ Created 3 layout templates")
        
        await db.commit()
        logger.info("✅ Database seeded successfully!")
        logger.info("\n🔐 Super Admin Credentials:")
        logger.info("   Email: admin@tableos.com")
        logger.info("   Password: Admin@123")

if __name__ == "__main__":
    asyncio.run(seed_data())