from pydantic import BaseModel, EmailStr, Field
from typing import Optional
import uuid
from datetime import datetime
from app.models.user import OTPPurpose

class UserBase(BaseModel):
    email: EmailStr = Field(..., max_length=255)

class UserCreate(UserBase):
    password: str = Field(min_length=8, max_length=128)
    role: str = Field("applicant", max_length=50)

class UserResponse(UserBase):
    id: uuid.UUID
    role: str
    is_active: bool
    is_verified: bool
    created_at: datetime
    
    model_config = {"from_attributes": True}

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"

class ChangePasswordRequest(BaseModel):
    old_password: str = Field(..., max_length=128)
    new_password: str = Field(min_length=8, max_length=128)

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    token: str = Field(..., max_length=512)
    new_password: str = Field(min_length=8, max_length=128)
    
class VerifyEmailRequest(BaseModel):
    token: str = Field(..., max_length=512)
    
class RefreshTokenRequest(BaseModel):
    refresh_token: str = Field(..., max_length=1024)

class OTPSendRequest(BaseModel):
    email: EmailStr
    purpose: OTPPurpose

class OTPVerifyRequest(BaseModel):
    email: EmailStr
    otp: str = Field(..., min_length=6, max_length=6)
    purpose: OTPPurpose
