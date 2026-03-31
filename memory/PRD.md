# TableOS - Product Requirements Document

## Original Problem Statement
Build a white-label SaaS platform (TableOS) for restaurants, cafes, and food businesses. Key features include multi-tenant isolation, item-level fulfillment flags (Dine-in, Takeout, Delivery), Super Admin dashboard, Business Admin dashboard, Customer-facing frontend, Waiter app, Delivery agent app, and Kitchen Display System (KDS).

## Architecture
- **Backend**: FastAPI + MongoDB (motor async driver)
- **Frontend**: React 19 + Tailwind CSS + Shadcn UI + React Router v7
- **Database**: MongoDB (local instance via motor)
- **Auth**: JWT tokens (python-jose + bcrypt via passlib)
- **Deployment**: Emergent Platform (preview)

## User Personas
1. **Super Admin** - Platform owner managing all tenants
2. **Business Admin** - Restaurant owner managing their business
3. **Waiter** - Front-of-house staff managing tables and orders
4. **Kitchen Staff** - Kitchen team processing food orders
5. **Delivery Agent** - Delivery personnel fulfilling delivery orders
6. **Customer** - End user ordering food

## What's Been Implemented (Feb 2026)

### Backend (100% of core)
- JWT auth (login, register, logout, token refresh)
- Multi-tenant data model
- Menu CRUD (categories + items with fulfillment types)
- Orders CRUD with status pipeline
- Tables CRUD with QR code generation
- Super Admin APIs (stats, tenant management)
- Waiter, Kitchen, Delivery APIs
- Public APIs (tenant config, menu, QR validation)
- Analytics dashboard API
- Database auto-seeding with demo data

### Frontend (100% of core apps)
- Login/Register with role-based routing
- Super Admin Dashboard + Tenants Management
- Business Admin Dashboard + Menu Manager + Orders Manager + Tables Manager + Staff Overview
- Customer Home + Menu (with cart) + Cart + Checkout + Order Tracking
- Waiter Dashboard (tables + orders view)
- Kitchen Display System (3-column Kanban)
- Delivery Agent Dashboard (active/available/history)
- Restaurant Onboarding Wizard
- Dark theme throughout with consistent design system

## Prioritized Backlog

### P0 (Critical)
- None currently - all core features working

### P1 (High)
- Analytics charts (revenue, order volume, popular items)
- QR code scan flow (QR → table detection → auto-menu)
- Real-time WebSocket updates for orders

### P2 (Medium)
- Payment integration (Stripe/Razorpay)
- AI-powered dish recommendations (OpenAI)
- Loyalty points & tier system
- Coupon management with validation

### P3 (Low)
- WhatsApp notifications
- SMS OTP verification
- Push notifications (FCM)
- Custom domain support per tenant
- Advanced analytics with date ranges
- Menu item images upload
- Multi-language support

## Demo Credentials
| Role | Email | Password |
|------|-------|----------|
| Super Admin | admin@tableos.com | Admin@123 |
| Restaurant Owner | owner@demo.com | Owner@123 |
| Waiter | waiter@demo.com | Waiter@123 |
| Kitchen | kitchen@demo.com | Kitchen@123 |
| Delivery | delivery@demo.com | Delivery@123 |
| Customer | customer@test.com | Customer@123 |
