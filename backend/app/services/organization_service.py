from typing import List
from fastapi import status
import uuid
import secrets
from datetime import datetime, timedelta, timezone

from app.schemas.organization import OrganizationCreate, OrganizationUpdate, InvitationCreate
from app.models.organization import Organization, OfficerProfile, InvitationStatus, Invitation
from app.models.user import RoleEnum
from app.core.security import get_password_hash
from app.core.uow import UnitOfWork
from app.core.exceptions import BadRequestException, NotFoundException

class OrganizationService:
    @staticmethod
    async def create_organization(uow: UnitOfWork, org_in: OrganizationCreate, admin_user_id: uuid.UUID) -> Organization:
        if org_in.domain:
            existing = await uow.organizations.get_by_domain(uow.db, org_in.domain)
            if existing:
                raise BadRequestException("Domain already taken")
                
        new_org = await uow.organizations.create(uow.db, org_in.model_dump())
        
        # Create officer profile for the creator
        await uow.officer_profiles.create(uow.db, {
            "user_id": admin_user_id,
            "organization_id": new_org.id,
            "title": "Admin"
        })
        
        return new_org
        
    @staticmethod
    async def get_my_organization(uow: UnitOfWork, user_id: uuid.UUID) -> Organization:
        officer = await uow.officer_profiles.get_by_user_id(uow.db, user_id)
        if not officer:
            raise NotFoundException("User is not part of any organization")
            
        return await uow.organizations.get(uow.db, officer.organization_id)

    @staticmethod
    async def invite_officer(uow: UnitOfWork, org_id: uuid.UUID, invite_in: InvitationCreate) -> Invitation:
        # Check if email is already a user
        existing_user = await uow.users.get_by_email(uow.db, invite_in.email)
        if existing_user:
            # Maybe handle differently if user already exists
            pass
            
        token = secrets.token_urlsafe(32)
        expires_at = datetime.now(timezone.utc) + timedelta(days=7)
        
        invitation = await uow.invitations.create(uow.db, {
            "organization_id": org_id,
            "email": invite_in.email,
            "token": token,
            "status": InvitationStatus.pending,
            "expires_at": expires_at
        })
        
        # TODO: Send email
        return invitation
        
    @staticmethod
    async def accept_invitation(uow: UnitOfWork, token: str, password: str):
        invitation = await uow.invitations.get_by_token(uow.db, token)
        if not invitation or invitation.status != InvitationStatus.pending:
            raise BadRequestException("Invalid or expired invitation")
            
        if invitation.expires_at < datetime.now(timezone.utc):
            await uow.invitations.update(uow.db, invitation, {"status": InvitationStatus.expired})
            raise BadRequestException("Invitation expired")
            
        # Create user
        hashed_password = get_password_hash(password)
        new_user = await uow.users.create(uow.db, {
            "email": invitation.email,
            "hashed_password": hashed_password,
            "role": RoleEnum.officer,
            "is_active": True,
            "is_verified": True
        })
        
        # Create officer profile
        await uow.officer_profiles.create(uow.db, {
            "user_id": new_user.id,
            "organization_id": invitation.organization_id,
            "title": "Officer"
        })
        
        # Mark invitation accepted
        await uow.invitations.update(uow.db, invitation, {"status": InvitationStatus.accepted})
        return {"message": "Invitation accepted successfully"}
        
    @staticmethod
    async def get_officers(uow: UnitOfWork, org_id: uuid.UUID) -> List[OfficerProfile]:
        return await uow.officer_profiles.get_officers_by_org(uow.db, org_id)
        
    @staticmethod
    async def deactivate_officer(uow: UnitOfWork, org_id: uuid.UUID, officer_id: uuid.UUID):
        officer = await uow.officer_profiles.get(uow.db, officer_id)
        if not officer or officer.organization_id != org_id:
            raise NotFoundException("Officer not found")
            
        await uow.officer_profiles.update(uow.db, officer, {"is_active": False})
        return {"message": "Officer deactivated"}

