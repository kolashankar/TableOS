from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime, timedelta, timezone
from ..config.database import get_db
from ..schemas.auth import (
    RegisterRequest, LoginRequest, TokenResponse, UserResponse,
    SendOTPRequest, VerifyOTPRequest, MessageResponse,
    RefreshTokenRequest, ForgotPasswordRequest, ResetPasswordRequest
)
from ..services.auth_service import (
    hash_password, verify_password, create_access_token, create_refresh_token,
    generate_otp, get_user_by_email, get_user_by_phone, create_user, create_session
)
from ..services.otp_service import otp_service
from ..models.user import User, Role
from ..middleware.auth import get_current_user
from sqlalchemy import select, update
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=TokenResponse)
async def register(data: RegisterRequest, db: AsyncSession = Depends(get_db)):
    """Register new tenant admin"""
    
    # Check if user already exists
    existing_user = await get_user_by_email(db, data.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists"
        )
    
    existing_phone = await get_user_by_phone(db, data.phone)
    if existing_phone:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this phone already exists"
        )
    
    # Create user with ADMIN role (they will create their tenant)
    user = await create_user(
        db=db,
        email=data.email,
        name=data.name,
        password=data.password,
        phone=data.phone,
        role=Role.ADMIN  # Tenant admins start as ADMIN
    )
    
    # Create tokens
    access_token = create_access_token({"sub": user.id, "role": user.role.value})
    refresh_token = create_refresh_token({"sub": user.id})
    
    # Save session
    await create_session(db, user.id, refresh_token)
    
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=UserResponse.model_validate(user)
    )

@router.post("/send-otp", response_model=MessageResponse)
async def send_otp(data: SendOTPRequest, db: AsyncSession = Depends(get_db)):
    """Send OTP to phone number"""
    
    # Check if user exists
    user = await get_user_by_phone(db, data.phone)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Generate OTP
    otp = generate_otp()
    otp_expiry = datetime.now(timezone.utc) + timedelta(minutes=10)
    
    # Update user with OTP
    await db.execute(
        update(User)
        .where(User.id == user.id)
        .values(otp=otp, otp_expires_at=otp_expiry)
    )
    await db.commit()
    
    # Send OTP via SMS (mocked)
    await otp_service.send_otp(data.phone, otp)
    
    return MessageResponse(message=f"OTP sent to {data.phone}")

@router.post("/verify-otp", response_model=TokenResponse)
async def verify_otp(data: VerifyOTPRequest, db: AsyncSession = Depends(get_db)):
    """Verify OTP and login"""
    
    user = await get_user_by_phone(db, data.phone)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Check OTP
    if not user.otp or user.otp != data.otp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid OTP"
        )
    
    # Check expiry
    if user.otp_expires_at < datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="OTP expired"
        )
    
    # Clear OTP
    await db.execute(
        update(User)
        .where(User.id == user.id)
        .values(otp=None, otp_expires_at=None, last_login_at=datetime.now(timezone.utc))
    )
    await db.commit()
    
    # Create tokens
    access_token = create_access_token({"sub": user.id, "role": user.role.value})
    refresh_token = create_refresh_token({"sub": user.id})
    
    # Save session
    await create_session(db, user.id, refresh_token)
    
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=UserResponse.model_validate(user)
    )

@router.post("/login", response_model=TokenResponse)
async def login(data: LoginRequest, db: AsyncSession = Depends(get_db)):
    """Login with email and password"""
    
    user = await get_user_by_email(db, data.email, data.tenant_slug)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    if not user.password_hash:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please use OTP login for this account"
        )
    
    if not verify_password(data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive"
        )
    
    # Update last login
    await db.execute(
        update(User)
        .where(User.id == user.id)
        .values(last_login_at=datetime.now(timezone.utc))
    )
    await db.commit()
    
    # Create tokens
    access_token = create_access_token({"sub": user.id, "role": user.role.value})
    refresh_token = create_refresh_token({"sub": user.id})
    
    # Save session
    await create_session(db, user.id, refresh_token)
    
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=UserResponse.model_validate(user)
    )

@router.post("/forgot-password", response_model=MessageResponse)
async def forgot_password(data: ForgotPasswordRequest, db: AsyncSession = Depends(get_db)):
    """Send password reset OTP"""
    
    user = await get_user_by_email(db, data.email)
    if not user:
        # Don't reveal if user exists
        return MessageResponse(message="If the email exists, an OTP has been sent")
    
    if not user.phone:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No phone number associated with this account"
        )
    
    # Generate OTP
    otp = generate_otp()
    otp_expiry = datetime.now(timezone.utc) + timedelta(minutes=10)
    
    # Update user
    await db.execute(
        update(User)
        .where(User.id == user.id)
        .values(otp=otp, otp_expires_at=otp_expiry)
    )
    await db.commit()
    
    # Send OTP
    await otp_service.send_otp(user.phone, otp)
    
    return MessageResponse(message="OTP sent to your registered phone number")

@router.post("/reset-password", response_model=MessageResponse)
async def reset_password(data: ResetPasswordRequest, db: AsyncSession = Depends(get_db)):
    """Reset password with OTP"""
    
    user = await get_user_by_email(db, data.email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Verify OTP
    if not user.otp or user.otp != data.otp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid OTP"
        )
    
    if user.otp_expires_at < datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="OTP expired"
        )
    
    # Update password and clear OTP
    await db.execute(
        update(User)
        .where(User.id == user.id)
        .values(
            password_hash=hash_password(data.new_password),
            otp=None,
            otp_expires_at=None
        )
    )
    await db.commit()
    
    return MessageResponse(message="Password reset successfully")

@router.get("/me", response_model=UserResponse)
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    """Get current user info"""
    return UserResponse.model_validate(current_user)

@router.post("/logout", response_model=MessageResponse)
async def logout(
    data: RefreshTokenRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Logout and invalidate refresh token"""
    from ..models.user import Session as UserSession
    
    # Delete session
    await db.execute(
        select(UserSession).filter(UserSession.refresh_token == data.refresh_token)
    )
    await db.commit()
    
    return MessageResponse(message="Logged out successfully")