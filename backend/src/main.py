from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from contextlib import asynccontextmanager
import logging
import time

from .config.settings import settings
from .config.redis_client import redis_client
from .routes.auth import router as auth_router
from .routes.superadmin import router as superadmin_router
from .routes.onboarding import router as onboarding_router
from .routes.menu import router as menu_router
from .routes.orders import router as orders_router
from .routes.tables import router as tables_router
from .routes.public import router as public_router
from .routes.loyalty import router as loyalty_router, coupon_router, review_router
from .routes.analytics import router as analytics_router

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan events"""
    # Startup
    logger.info("🚀 TableOS Backend starting...")
    await redis_client.connect()
    logger.info(f"✅ Environment: {settings.environment}")
    logger.info(f"✅ Backend URL: {settings.backend_url}")
    yield
    # Shutdown
    await redis_client.close()
    logger.info("👋 TableOS Backend stopped")

# Create FastAPI app
app = FastAPI(
    title="TableOS API",
    description="World-Class Restaurant & Café SaaS Platform",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request logging middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    
    # Process request
    response = await call_next(request)
    
    # Log
    process_time = time.time() - start_time
    logger.info(
        f"{request.method} {request.url.path} "
        f"completed in {process_time:.3f}s with status {response.status_code}"
    )
    
    return response

# Exception handlers
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Handle validation errors"""
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "success": False,
            "error": {
                "code": "VALIDATION_ERROR",
                "message": "Invalid request data",
                "details": exc.errors()
            }
        }
    )

@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    """Handle general exceptions"""
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "success": False,
            "error": {
                "code": "INTERNAL_SERVER_ERROR",
                "message": "An unexpected error occurred"
            }
        }
    )

# Health check
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "TableOS API",
        "version": "1.0.0",
        "environment": settings.environment
    }

# Root endpoint
@app.get("/api")
async def root():
    """API root"""
    return {
        "message": "Welcome to TableOS API",
        "version": "1.0.0",
        "docs": "/api/docs"
    }

# Include routers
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

# For development
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "src.main:app",
        host="0.0.0.0",
        port=8001,
        reload=True
    )
