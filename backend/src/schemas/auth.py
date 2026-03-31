from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional
from datetime import datetime
from ..models.user import Role

# Request schemas
class RegisterRequest(BaseModel):
    email: EmailStr
    phone: str
    name: str
    password: str = Field(min_length=8)
    business_type: Optional[str] = "restaurant"
    
    @field_validator('phone')
    def validate_phone(cls, v):
        # Simple validation
        if not v or len(v) < 10:
            raise ValueError('Invalid phone number')
        return v

class SendOTPRequest(BaseModel):
    phone: str

class VerifyOTPRequest(BaseModel):
    phone: str
    otp: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    tenant_slug: Optional[str] = None

class RefreshTokenRequest(BaseModel):
    refresh_token: str

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    email: EmailStr
    otp: str
    new_password: str = Field(min_length=8)

# Response schemas
class UserResponse(BaseModel):
    id: str
    email: str
    phone: Optional[str]
    name: str
    avatar_url: Optional[str]
    role: Role
    tenant_id: Optional[str]
    is_active: bool
    created_at: datetime
    
    model_config = {"from_attributes": True}

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse

class MessageResponse(BaseModel):
    message: str
    success: bool = True