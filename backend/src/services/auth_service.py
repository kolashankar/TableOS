from passlib.context import CryptContext
from jose import jwt
from datetime import datetime, timedelta, timezone
from ..config.settings import settings
from ..models.user import User, Session as UserSession, Role
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import secrets
import logging

logger = logging.getLogger(__name__)
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    """Hash password using bcrypt"""
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password against hash"""
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict) -> str:
    """Create JWT access token"""
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.access_token_expire_minutes)
    to_encode.update({"exp": expire, "type": "access"})
    return jwt.encode(to_encode, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)

def create_refresh_token(data: dict) -> str:
    """Create JWT refresh token"""
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(days=settings.refresh_token_expire_days)
    to_encode.update({"exp": expire, "type": "refresh"})
    return jwt.encode(to_encode, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)

def generate_otp() -> str:
    """Generate 4-digit OTP"""
    return str(secrets.randbelow(9000) + 1000)

async def get_user_by_email(db: AsyncSession, email: str, tenant_id: str = None) -> User:
    """Get user by email"""
    query = select(User).filter(User.email == email)
    if tenant_id:
        query = query.filter(User.tenant_id == tenant_id)
    result = await db.execute(query)
    return result.scalar_one_or_none()

async def get_user_by_phone(db: AsyncSession, phone: str, tenant_id: str = None) -> User:
    """Get user by phone"""
    query = select(User).filter(User.phone == phone)
    if tenant_id:
        query = query.filter(User.tenant_id == tenant_id)
    result = await db.execute(query)
    return result.scalar_one_or_none()

async def create_user(
    db: AsyncSession,
    email: str,
    name: str,
    password: str = None,
    phone: str = None,
    role: Role = Role.CUSTOMER,
    tenant_id: str = None
) -> User:
    """Create new user"""
    user = User(
        email=email,
        name=name,
        phone=phone,
        password_hash=hash_password(password) if password else None,
        role=role,
        tenant_id=tenant_id
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user

async def create_session(
    db: AsyncSession,
    user_id: str,
    refresh_token: str,
    device_info: str = None,
    ip_address: str = None
) -> UserSession:
    """Create session for user"""
    expires_at = datetime.now(timezone.utc) + timedelta(days=settings.refresh_token_expire_days)
    session = UserSession(
        user_id=user_id,
        refresh_token=refresh_token,
        device_info=device_info,
        ip_address=ip_address,
        expires_at=expires_at
    )
    db.add(session)
    await db.commit()
    await db.refresh(session)
    return session