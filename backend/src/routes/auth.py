from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime, timezone
from ..config.database import db
from ..services.auth_service import hash_password, verify_password, create_access_token, create_refresh_token, generate_id
from ..middleware.auth import get_current_user
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/auth", tags=["Authentication"])

class RegisterRequest(BaseModel):
    email: EmailStr
    phone: str = ""
    name: str
    password: str
    business_type: Optional[str] = "restaurant"

class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    tenant_slug: Optional[str] = None

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: dict

@router.post("/register")
async def register(data: RegisterRequest):
    existing = await db.users.find_one({"email": data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="User with this email already exists")

    user = {
        "id": generate_id(),
        "email": data.email,
        "phone": data.phone,
        "name": data.name,
        "password_hash": hash_password(data.password),
        "role": "ADMIN",
        "tenant_id": None,
        "is_active": True,
        "avatar_url": None,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(user)

    access_token = create_access_token({"sub": user["id"], "role": user["role"]})
    refresh_token = create_refresh_token({"sub": user["id"]})

    user_response = {k: v for k, v in user.items() if k not in ("_id", "password_hash")}
    return {"access_token": access_token, "refresh_token": refresh_token, "token_type": "bearer", "user": user_response}

@router.post("/login")
async def login(data: LoginRequest):
    query = {"email": data.email}
    user = await db.users.find_one(query, {"_id": 0})

    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not user.get("password_hash"):
        raise HTTPException(status_code=400, detail="Please use OTP login")
    if not verify_password(data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not user.get("is_active", True):
        raise HTTPException(status_code=403, detail="Account is inactive")

    await db.users.update_one({"id": user["id"]}, {"$set": {"last_login_at": datetime.now(timezone.utc).isoformat()}})

    access_token = create_access_token({"sub": user["id"], "role": user["role"]})
    refresh_token = create_refresh_token({"sub": user["id"]})

    user_response = {k: v for k, v in user.items() if k not in ("_id", "password_hash")}
    return {"access_token": access_token, "refresh_token": refresh_token, "token_type": "bearer", "user": user_response}

@router.get("/me")
async def get_me(current_user=Depends(get_current_user)):
    return {k: v for k, v in current_user.items() if k not in ("_id", "password_hash")}

@router.post("/logout")
async def logout(current_user=Depends(get_current_user)):
    return {"message": "Logged out successfully", "success": True}
