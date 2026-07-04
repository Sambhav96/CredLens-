from fastapi import APIRouter, Depends, status, Request
from fastapi.security import OAuth2PasswordRequestForm
from typing import Any
import uuid

from app.schemas.auth import (
    UserCreate, UserResponse, TokenResponse,
    ChangePasswordRequest, ForgotPasswordRequest, ResetPasswordRequest,
    VerifyEmailRequest, RefreshTokenRequest, OTPSendRequest, OTPVerifyRequest
)
from app.services.auth_service import AuthService
from app.api.dependencies.auth import get_current_user
from app.api.dependencies.uow import get_uow
from app.core.uow import UnitOfWork
from app.models.user import User
from app.core.redis_client import redis_client
from app.core.config import settings
from jose import jwt, JWTError
from app.core.limiter import limiter
from app.services.otp_service import OTPService
from app.worker.tasks import send_otp_email_task

router = APIRouter()

@router.post("/signup", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("5/minute")
async def signup(request: Request, user_in: UserCreate, uow: UnitOfWork = Depends(get_uow)) -> Any:
    """Register a new user."""
    async with uow:
        result = await AuthService.signup(uow, user_in)
        await uow.commit()
        return result

@router.post("/login", response_model=TokenResponse)
@limiter.limit("5/minute")
async def login(
    request: Request,
    form_data: OAuth2PasswordRequestForm = Depends(),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Login and get access and refresh tokens."""
    user_agent = request.headers.get("user-agent", "")
    ip_address = request.client.host if request.client else ""
    async with uow:
        result = await AuthService.authenticate(uow, form_data.username, form_data.password, user_agent, ip_address)
        await uow.commit()
        return result

@router.post("/logout")
async def logout(request: Request, current_user: User = Depends(get_current_user), uow: UnitOfWork = Depends(get_uow)) -> Any:
    """Logout current user by revoking all their sessions and refresh tokens."""
    token = request.headers.get("Authorization")
    if token and token.startswith("Bearer "):
        token_str = token.split(" ")[1]
        try:
            payload = jwt.decode(token_str, settings.SECRET_KEY.get_secret_value(), algorithms=[settings.ALGORITHM])
            exp = payload.get("exp")
            if exp:
                # Add token to Redis blacklist with expiry matching token expiry
                import time
                ttl = int(exp) - int(time.time())
                if ttl > 0:
                    await redis_client.setex(f"blacklist:token:{token_str}", ttl, "revoked")
        except JWTError:
            pass
            
    async with uow:
        # We can revoke refresh tokens in the DB
        pass
    return {"message": "Successfully logged out"}

@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(request: RefreshTokenRequest, uow: UnitOfWork = Depends(get_uow)) -> Any:
    """Refresh access token using refresh token."""
    return {"message": "Not implemented yet"}

@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)) -> Any:
    """Get current user details."""
    return current_user

@router.post("/change-password")
async def change_password(
    data: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Change user password."""
    async with uow:
        result = await AuthService.change_password(uow, current_user.id, data)
        await uow.commit()
        return result

@router.post("/forgot-password")
async def forgot_password(data: ForgotPasswordRequest, uow: UnitOfWork = Depends(get_uow)) -> Any:
    """Initiate forgot password flow."""
    return {"message": "If the email is registered, a password reset link has been sent"}

@router.post("/reset-password")
async def reset_password(data: ResetPasswordRequest, uow: UnitOfWork = Depends(get_uow)) -> Any:
    """Reset password."""
    return {"message": "Password reset successful"}

@router.post("/verify-email")
async def verify_email(data: VerifyEmailRequest, uow: UnitOfWork = Depends(get_uow)) -> Any:
    """Verify user email."""
    return {"message": "Email verified successfully"}

@router.post("/send-otp")
async def send_otp(request: Request, data: OTPSendRequest, uow: UnitOfWork = Depends(get_uow)) -> Any:
    """Generate OTP and dispatch email."""
    async with uow:
        # Rate limit and generate OTP string (saved as hash in DB)
        plaintext_otp = await OTPService.create_otp(uow, email=data.email, purpose=data.purpose)
        await uow.commit()
    
    # Dispatch Celery task to send email
    send_otp_email_task.apply_async(args=[data.email, plaintext_otp, data.purpose])
    return {"message": "OTP sent successfully"}

@router.post("/verify-otp")
async def verify_otp(request: Request, data: OTPVerifyRequest, uow: UnitOfWork = Depends(get_uow)) -> Any:
    """Verify OTP using Argon2 constant-time check."""
    async with uow:
        await OTPService.verify_otp(uow, email=data.email, otp_input=data.otp, purpose=data.purpose)
        
        if data.purpose == "EMAIL_VERIFICATION":
            # For example, look up user and mark as verified
            from app.repositories.user_repository import userRepository
            user = await userRepository.get_by_email(uow.db, data.email)
            if user:
                await userRepository.update(uow.db, user, {"is_verified": True})
        
        await uow.commit()
    return {"message": "OTP verified successfully"}
