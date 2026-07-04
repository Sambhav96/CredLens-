from typing import Optional
from app.core.uow import UnitOfWork
from app.core.exceptions import BadRequestException, UnauthorizedException, NotFoundException
from app.core.security import get_password_hash, verify_password, create_access_token
from app.schemas.auth import UserCreate, UserResponse, ChangePasswordRequest
from app.services.token_service import TokenService
from app.models.user import User
import uuid

class AuthService:
    @staticmethod
    async def signup(uow: UnitOfWork, user_in: UserCreate) -> UserResponse:
        user = await uow.users.get_by_email(uow.db, email=user_in.email)
        if user:
            raise BadRequestException("User with this email already exists")
        
        user_data = user_in.model_dump(exclude={"password"})
        user_data["hashed_password"] = get_password_hash(user_in.password)
        
        new_user = await uow.users.create(uow.db, obj_in=user_data)
        return UserResponse.model_validate(new_user)

    @staticmethod
    async def authenticate(uow: UnitOfWork, email: str, password: str, user_agent: str, ip_address: str):
        user = await uow.users.get_by_email(uow.db, email=email)
        if not user:
            raise UnauthorizedException("Invalid credentials")
            
        if not user.is_active:
            raise BadRequestException("Inactive user")
            
        if not verify_password(password, user.hashed_password):
            raise UnauthorizedException("Invalid credentials")
            
        access_token = create_access_token(subject=str(user.id))
        refresh_token = await TokenService.create_refresh_token(uow, user.id)
        await TokenService.create_session(uow, user.id, user_agent, ip_address)
        
        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer"
        }
        
    @staticmethod
    async def change_password(uow: UnitOfWork, user_id: uuid.UUID, data: ChangePasswordRequest):
        user = await uow.users.get(uow.db, user_id)
        if not user:
            raise NotFoundException("User not found")
            
        if not verify_password(data.old_password, user.hashed_password):
            raise BadRequestException("Invalid old password")
            
        await uow.users.update(uow.db, user, {"hashed_password": get_password_hash(data.new_password)})
        return {"message": "Password changed successfully"}

    @staticmethod
    async def delete_user(uow: UnitOfWork, user_id: uuid.UUID):
        # Application-level soft-delete cascading
        user = await uow.users.get(uow.db, user_id)
        if not user:
            raise NotFoundException("User not found")
        
        # Soft-delete the user (base repo now handles this via the delete method overriding to soft delete)
        await uow.users.delete(uow.db, user_id)
        
        # Manually cascade soft-deletes to business entities
        if user.role == "applicant":
            profile = await uow.applicants.get_by_user_id(uow.db, user_id)
            if profile:
                await uow.applicants.delete(uow.db, profile.id)
                # Further cascading could go here, e.g., FinancialRecords
                
        return {"message": "User and associated business entities soft-deleted successfully"}

