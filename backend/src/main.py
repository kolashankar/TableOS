from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from dotenv import load_dotenv
import logging
import os

load_dotenv()

from .config.database import db
from .config.settings import CORS_ORIGINS, ENVIRONMENT
from .services.auth_service import hash_password, generate_id
from .routes.auth import router as auth_router
from .routes.superadmin import router as superadmin_router
from .routes.onboarding import router as onboarding_router
from .routes.menu import router as menu_router
from .routes.orders import router as orders_router
from .routes.tables import router as tables_router
from .routes.public import router as public_router
from .routes.loyalty import loyalty_router, coupon_router, review_router
from .routes.analytics import router as analytics_router
from .routes.waiter import router as waiter_router
from .routes.kitchen import router as kitchen_router
from .routes.delivery import router as delivery_router
from .routes.templates import router as templates_router
from .routes.settings import router as settings_router, notifications_router
from .routes.ai import router as ai_router

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)


async def seed_database():
    """Seed initial data if database is empty"""
    admin_exists = await db.users.find_one({"email": "admin@tableos.com"})
    if admin_exists:
        logger.info("Database already seeded")
        return

    logger.info("Seeding database...")

    # Create demo tenant
    tenant_id = generate_id()
    tenant = {
        "id": tenant_id,
        "slug": "demo",
        "business_name": "Demo Restaurant",
        "tagline": "Fresh food, fast delivery",
        "description": "A demo restaurant showcasing all TableOS features. Enjoy our curated menu of delicious dishes available for dine-in, takeout, and delivery.",
        "business_type": "restaurant",
        "phone": "+91 9876543210",
        "email": "contact@demorestaurant.com",
        "address": "123 Food Street, Mumbai, MH 400001",
        "dine_in_enabled": True,
        "takeout_enabled": True,
        "delivery_enabled": True,
        "tax_rate": 0.05,
        "tax_name": "GST",
        "delivery_fee": 4000,
        "estimated_delivery_mins": 45,
        "km_radius": 5.0,
        "cash_enabled": True,
        "status": "active",
        "logo_url": None,
        "banner_url": None,
        "theme_tokens": None,
        "operating_hours": {
            "monday": {"open": "09:00", "close": "22:00", "closed": False},
            "tuesday": {"open": "09:00", "close": "22:00", "closed": False},
            "wednesday": {"open": "09:00", "close": "22:00", "closed": False},
            "thursday": {"open": "09:00", "close": "22:00", "closed": False},
            "friday": {"open": "09:00", "close": "23:00", "closed": False},
            "saturday": {"open": "10:00", "close": "23:00", "closed": False},
            "sunday": {"open": "10:00", "close": "22:00", "closed": False},
        },
        "created_at": "2026-01-01T00:00:00+00:00",
    }
    await db.tenants.insert_one(tenant)

    # Create Super Admin
    super_admin = {
        "id": generate_id(),
        "email": "admin@tableos.com",
        "phone": "+91 9999999999",
        "name": "Super Admin",
        "password_hash": hash_password("Admin@123"),
        "role": "SUPER_ADMIN",
        "tenant_id": None,
        "is_active": True,
        "avatar_url": None,
        "created_at": "2026-01-01T00:00:00+00:00",
        "updated_at": "2026-01-01T00:00:00+00:00",
    }
    await db.users.insert_one(super_admin)

    # Create Business Admin
    biz_admin = {
        "id": generate_id(),
        "email": "owner@demo.com",
        "phone": "+91 9876543210",
        "name": "Restaurant Owner",
        "password_hash": hash_password("Owner@123"),
        "role": "ADMIN",
        "tenant_id": tenant_id,
        "is_active": True,
        "avatar_url": None,
        "created_at": "2026-01-01T00:00:00+00:00",
        "updated_at": "2026-01-01T00:00:00+00:00",
    }
    await db.users.insert_one(biz_admin)

    # Create Waiter
    waiter = {
        "id": generate_id(),
        "email": "waiter@demo.com",
        "phone": "+91 8888888888",
        "name": "John Waiter",
        "password_hash": hash_password("Waiter@123"),
        "role": "WAITER",
        "tenant_id": tenant_id,
        "is_active": True,
        "avatar_url": None,
        "created_at": "2026-01-01T00:00:00+00:00",
        "updated_at": "2026-01-01T00:00:00+00:00",
    }
    await db.users.insert_one(waiter)

    # Create Kitchen Staff
    kitchen = {
        "id": generate_id(),
        "email": "kitchen@demo.com",
        "phone": "+91 7777777777",
        "name": "Chef Kumar",
        "password_hash": hash_password("Kitchen@123"),
        "role": "KITCHEN",
        "tenant_id": tenant_id,
        "is_active": True,
        "avatar_url": None,
        "created_at": "2026-01-01T00:00:00+00:00",
        "updated_at": "2026-01-01T00:00:00+00:00",
    }
    await db.users.insert_one(kitchen)

    # Create Delivery Agent
    delivery = {
        "id": generate_id(),
        "email": "delivery@demo.com",
        "phone": "+91 6666666666",
        "name": "Raj Delivery",
        "password_hash": hash_password("Delivery@123"),
        "role": "DELIVERY",
        "tenant_id": tenant_id,
        "is_active": True,
        "avatar_url": None,
        "created_at": "2026-01-01T00:00:00+00:00",
        "updated_at": "2026-01-01T00:00:00+00:00",
    }
    await db.users.insert_one(delivery)

    # Create Customer
    customer = {
        "id": generate_id(),
        "email": "customer@test.com",
        "phone": "+91 5555555555",
        "name": "Test Customer",
        "password_hash": hash_password("Customer@123"),
        "role": "CUSTOMER",
        "tenant_id": tenant_id,
        "is_active": True,
        "avatar_url": None,
        "created_at": "2026-01-01T00:00:00+00:00",
        "updated_at": "2026-01-01T00:00:00+00:00",
    }
    await db.users.insert_one(customer)

    # Create Menu Categories
    cat_starters = {"id": generate_id(), "tenant_id": tenant_id, "name": "Starters", "description": "Appetizers and small bites", "sort_order": 0, "created_at": "2026-01-01T00:00:00+00:00"}
    cat_mains = {"id": generate_id(), "tenant_id": tenant_id, "name": "Main Course", "description": "Hearty main dishes", "sort_order": 1, "created_at": "2026-01-01T00:00:00+00:00"}
    cat_drinks = {"id": generate_id(), "tenant_id": tenant_id, "name": "Beverages", "description": "Refreshing drinks", "sort_order": 2, "created_at": "2026-01-01T00:00:00+00:00"}
    cat_desserts = {"id": generate_id(), "tenant_id": tenant_id, "name": "Desserts", "description": "Sweet endings", "sort_order": 3, "created_at": "2026-01-01T00:00:00+00:00"}
    await db.menu_categories.insert_many([cat_starters, cat_mains, cat_drinks, cat_desserts])

    # Create Menu Items
    menu_items = [
        {"id": generate_id(), "tenant_id": tenant_id, "category_id": cat_starters["id"], "name": "Paneer Tikka", "description": "Marinated cottage cheese grilled to perfection", "base_price": 28000, "fulfillment_types": ["dine_in", "takeout", "delivery"], "is_veg": True, "is_available": True, "preparation_mins": 15, "sort_order": 0, "image_url": None, "created_at": "2026-01-01T00:00:00+00:00"},
        {"id": generate_id(), "tenant_id": tenant_id, "category_id": cat_starters["id"], "name": "Chicken 65", "description": "Spicy deep-fried chicken", "base_price": 32000, "fulfillment_types": ["dine_in", "takeout", "delivery"], "is_veg": False, "is_available": True, "preparation_mins": 20, "sort_order": 1, "image_url": None, "created_at": "2026-01-01T00:00:00+00:00"},
        {"id": generate_id(), "tenant_id": tenant_id, "category_id": cat_starters["id"], "name": "Veg Spring Rolls", "description": "Crispy rolls stuffed with vegetables", "base_price": 22000, "fulfillment_types": ["dine_in", "takeout"], "is_veg": True, "is_available": True, "preparation_mins": 12, "sort_order": 2, "image_url": None, "created_at": "2026-01-01T00:00:00+00:00"},
        {"id": generate_id(), "tenant_id": tenant_id, "category_id": cat_mains["id"], "name": "Butter Chicken", "description": "Tender chicken in creamy tomato gravy", "base_price": 38000, "fulfillment_types": ["dine_in", "takeout", "delivery"], "is_veg": False, "is_available": True, "preparation_mins": 25, "sort_order": 0, "image_url": None, "created_at": "2026-01-01T00:00:00+00:00"},
        {"id": generate_id(), "tenant_id": tenant_id, "category_id": cat_mains["id"], "name": "Dal Makhani", "description": "Slow-cooked black lentils in buttery gravy", "base_price": 28000, "fulfillment_types": ["dine_in", "takeout", "delivery"], "is_veg": True, "is_available": True, "preparation_mins": 20, "sort_order": 1, "image_url": None, "created_at": "2026-01-01T00:00:00+00:00"},
        {"id": generate_id(), "tenant_id": tenant_id, "category_id": cat_mains["id"], "name": "Biryani", "description": "Aromatic basmati rice with spices", "base_price": 35000, "fulfillment_types": ["dine_in", "takeout", "delivery"], "is_veg": False, "is_available": True, "preparation_mins": 30, "sort_order": 2, "image_url": None, "created_at": "2026-01-01T00:00:00+00:00"},
        {"id": generate_id(), "tenant_id": tenant_id, "category_id": cat_mains["id"], "name": "Naan Basket", "description": "Assorted freshly baked naans", "base_price": 15000, "fulfillment_types": ["dine_in", "takeout"], "is_veg": True, "is_available": True, "preparation_mins": 10, "sort_order": 3, "image_url": None, "created_at": "2026-01-01T00:00:00+00:00"},
        {"id": generate_id(), "tenant_id": tenant_id, "category_id": cat_drinks["id"], "name": "Mango Lassi", "description": "Creamy mango yogurt drink", "base_price": 12000, "fulfillment_types": ["dine_in", "takeout", "delivery"], "is_veg": True, "is_available": True, "preparation_mins": 5, "sort_order": 0, "image_url": None, "created_at": "2026-01-01T00:00:00+00:00"},
        {"id": generate_id(), "tenant_id": tenant_id, "category_id": cat_drinks["id"], "name": "Masala Chai", "description": "Traditional spiced tea", "base_price": 8000, "fulfillment_types": ["dine_in", "takeout"], "is_veg": True, "is_available": True, "preparation_mins": 5, "sort_order": 1, "image_url": None, "created_at": "2026-01-01T00:00:00+00:00"},
        {"id": generate_id(), "tenant_id": tenant_id, "category_id": cat_desserts["id"], "name": "Gulab Jamun", "description": "Deep-fried milk dumplings in sugar syrup", "base_price": 15000, "fulfillment_types": ["dine_in", "takeout", "delivery"], "is_veg": True, "is_available": True, "preparation_mins": 10, "sort_order": 0, "image_url": None, "created_at": "2026-01-01T00:00:00+00:00"},
        {"id": generate_id(), "tenant_id": tenant_id, "category_id": cat_desserts["id"], "name": "Rasmalai", "description": "Soft paneer balls in saffron milk", "base_price": 18000, "fulfillment_types": ["dine_in", "takeout"], "is_veg": True, "is_available": True, "preparation_mins": 8, "sort_order": 1, "image_url": None, "created_at": "2026-01-01T00:00:00+00:00"},
    ]
    await db.menu_items.insert_many(menu_items)

    # Create Dining Tables
    tables = [
        {"id": generate_id(), "tenant_id": tenant_id, "name": "Table 1", "section": "Indoor", "capacity": 4, "qr_token": "tbl_1_demo", "status": "available", "is_active": True, "created_at": "2026-01-01T00:00:00+00:00"},
        {"id": generate_id(), "tenant_id": tenant_id, "name": "Table 2", "section": "Indoor", "capacity": 2, "qr_token": "tbl_2_demo", "status": "available", "is_active": True, "created_at": "2026-01-01T00:00:00+00:00"},
        {"id": generate_id(), "tenant_id": tenant_id, "name": "Table 3", "section": "Indoor", "capacity": 6, "qr_token": "tbl_3_demo", "status": "available", "is_active": True, "created_at": "2026-01-01T00:00:00+00:00"},
        {"id": generate_id(), "tenant_id": tenant_id, "name": "Table 4", "section": "Outdoor", "capacity": 4, "qr_token": "tbl_4_demo", "status": "available", "is_active": True, "created_at": "2026-01-01T00:00:00+00:00"},
        {"id": generate_id(), "tenant_id": tenant_id, "name": "Table 5", "section": "Outdoor", "capacity": 8, "qr_token": "tbl_5_demo", "status": "available", "is_active": True, "created_at": "2026-01-01T00:00:00+00:00"},
        {"id": generate_id(), "tenant_id": tenant_id, "name": "VIP Booth", "section": "VIP", "capacity": 10, "qr_token": "tbl_vip_demo", "status": "available", "is_active": True, "created_at": "2026-01-01T00:00:00+00:00"},
    ]
    await db.dining_tables.insert_many(tables)

    # Create indexes
    await db.users.create_index("email", unique=True)
    await db.users.create_index("id", unique=True)
    await db.tenants.create_index("slug", unique=True)
    await db.tenants.create_index("id", unique=True)
    await db.menu_items.create_index("tenant_id")
    await db.menu_categories.create_index("tenant_id")
    await db.orders.create_index("tenant_id")
    await db.orders.create_index("customer_id")
    await db.dining_tables.create_index("tenant_id")
    await db.layout_templates.create_index("slug", unique=True)

    # Create Layout Templates
    templates = [
        {
            "id": generate_id(), "name": "Modern Minimal", "slug": "modern-minimal",
            "description": "Clean, elegant design with smooth animations. Perfect for upscale restaurants and cafes.",
            "preview_image_url": None,
            "config": {"layout": "minimal", "hero_style": "full_width", "menu_style": "card_grid", "animation": "fade_up", "font_heading": "Playfair Display", "font_body": "Inter"},
            "color_presets": [
                {"name": "Dark Elegant", "colors": {"primary": "#10b981", "secondary": "#6366f1", "accent": "#f59e0b", "background": "#0a0f1c", "surface": "#111827", "text_primary": "#ffffff", "text_secondary": "#94a3b8", "header_bg": "#111827", "footer_bg": "#0a0f1c", "button": "#10b981"}},
                {"name": "Minimal White", "colors": {"primary": "#1a1a2e", "secondary": "#16213e", "accent": "#e94560", "background": "#ffffff", "surface": "#f8fafc", "text_primary": "#1a1a2e", "text_secondary": "#64748b", "header_bg": "#ffffff", "footer_bg": "#1a1a2e", "button": "#e94560"}},
                {"name": "Fresh Green", "colors": {"primary": "#059669", "secondary": "#0d9488", "accent": "#f97316", "background": "#ecfdf5", "surface": "#ffffff", "text_primary": "#064e3b", "text_secondary": "#6b7280", "header_bg": "#ffffff", "footer_bg": "#064e3b", "button": "#059669"}},
            ],
            "is_active": True, "sort_order": 0, "created_at": "2026-01-01T00:00:00+00:00",
        },
        {
            "id": generate_id(), "name": "Bold Vibrant", "slug": "bold-vibrant",
            "description": "Eye-catching design with bold colors, 3D card effects, and parallax scrolling. Great for fast-food and trendy spots.",
            "preview_image_url": None,
            "config": {"layout": "bold", "hero_style": "parallax", "menu_style": "card_3d", "animation": "stagger_reveal", "font_heading": "Montserrat", "font_body": "Nunito"},
            "color_presets": [
                {"name": "Bold Red", "colors": {"primary": "#dc2626", "secondary": "#f97316", "accent": "#facc15", "background": "#1c1917", "surface": "#292524", "text_primary": "#ffffff", "text_secondary": "#a8a29e", "header_bg": "#1c1917", "footer_bg": "#0c0a09", "button": "#dc2626"}},
                {"name": "Warm Spice", "colors": {"primary": "#ea580c", "secondary": "#d97706", "accent": "#65a30d", "background": "#fffbeb", "surface": "#ffffff", "text_primary": "#451a03", "text_secondary": "#78716c", "header_bg": "#ffffff", "footer_bg": "#451a03", "button": "#ea580c"}},
                {"name": "Neon Night", "colors": {"primary": "#a855f7", "secondary": "#ec4899", "accent": "#06b6d4", "background": "#0f172a", "surface": "#1e293b", "text_primary": "#f1f5f9", "text_secondary": "#94a3b8", "header_bg": "#0f172a", "footer_bg": "#020617", "button": "#a855f7"}},
            ],
            "is_active": True, "sort_order": 1, "created_at": "2026-01-01T00:00:00+00:00",
        },
    ]
    await db.layout_templates.insert_many(templates)

    # Set demo tenant to use first template
    await db.tenants.update_one(
        {"id": tenant_id},
        {"$set": {
            "layout_template_id": templates[0]["id"],
            "layout_template_slug": "modern-minimal",
            "theme_tokens": {"primary": "#10b981", "secondary": "#6366f1", "accent": "#f59e0b", "background": "#0a0f1c", "surface": "#111827", "text_primary": "#ffffff", "text_secondary": "#94a3b8", "header_bg": "#111827", "footer_bg": "#0a0f1c", "button": "#10b981"},
            "theme_font": "Inter",
        }}
    )

    logger.info("Database seeded successfully!")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("TableOS Backend starting...")
    await seed_database()
    logger.info(f"Environment: {ENVIRONMENT}")
    yield
    logger.info("TableOS Backend stopped")


app = FastAPI(
    title="TableOS API",
    description="Restaurant & Cafe SaaS Platform",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "TableOS API", "version": "1.0.0"}

@app.get("/api")
async def root():
    return {"message": "Welcome to TableOS API", "version": "1.0.0", "docs": "/api/docs"}

app.include_router(auth_router, prefix="/api")
app.include_router(superadmin_router, prefix="/api")
app.include_router(onboarding_router, prefix="/api")
app.include_router(menu_router, prefix="/api")
app.include_router(orders_router, prefix="/api")
app.include_router(tables_router, prefix="/api")
app.include_router(public_router, prefix="/api")
app.include_router(loyalty_router, prefix="/api")
app.include_router(coupon_router, prefix="/api")
app.include_router(review_router, prefix="/api")
app.include_router(analytics_router, prefix="/api")
app.include_router(waiter_router, prefix="/api")
app.include_router(kitchen_router, prefix="/api")
app.include_router(delivery_router, prefix="/api")
app.include_router(templates_router, prefix="/api")
app.include_router(settings_router, prefix="/api")
app.include_router(notifications_router, prefix="/api")
app.include_router(ai_router, prefix="/api")
