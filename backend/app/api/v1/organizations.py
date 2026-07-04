from fastapi import APIRouter, Depends, status
from typing import Any, List
import uuid

from app.schemas.organization import (
    OrganizationCreate, OrganizationUpdate, OrganizationResponse,
    InvitationCreate, InvitationResponse, InvitationAccept, OfficerResponse
)
from app.services.organization_service import OrganizationService
from app.api.dependencies.auth import get_current_user
from app.api.dependencies.organization import get_current_organization
from app.api.dependencies.uow import get_uow
from app.core.uow import UnitOfWork
from app.core.exceptions import ForbiddenException
from app.models.user import User
from app.models.organization import Organization

router = APIRouter()

@router.post("", response_model=OrganizationResponse, status_code=status.HTTP_201_CREATED)
async def create_organization(
    org_in: OrganizationCreate,
    current_user: User = Depends(get_current_user),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Create a new organization."""
    async with uow:
        result = await OrganizationService.create_organization(uow, org_in, current_user.id)
        await uow.commit()
        return result

@router.get("/me", response_model=OrganizationResponse)
async def get_my_organization(
    current_org: Organization = Depends(get_current_organization)
) -> Any:
    """Get the current user's organization."""
    return current_org

@router.patch("/{id}", response_model=OrganizationResponse)
async def update_organization(
    id: uuid.UUID,
    org_in: OrganizationUpdate,
    current_org: Organization = Depends(get_current_organization),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Update organization details."""
    if current_org.id != id:
        raise ForbiddenException("Forbidden")
    # Implemented via repo in real app, assuming simple placeholder for now
    return current_org

@router.post("/{id}/invite", response_model=InvitationResponse)
async def invite_officer(
    id: uuid.UUID,
    invite_in: InvitationCreate,
    current_org: Organization = Depends(get_current_organization),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Invite an officer to the organization."""
    if current_org.id != id:
        raise ForbiddenException("Forbidden")
    async with uow:
        result = await OrganizationService.invite_officer(uow, id, invite_in)
        await uow.commit()
        return result

@router.post("/invitations/accept")
async def accept_invitation(
    data: InvitationAccept,
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Accept an invitation to join an organization."""
    async with uow:
        result = await OrganizationService.accept_invitation(uow, data.token, data.password)
        await uow.commit()
        return result

@router.get("/officers", response_model=List[OfficerResponse])
async def list_officers(
    current_org: Organization = Depends(get_current_organization),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """List all officers in the organization."""
    return await OrganizationService.get_officers(uow, current_org.id)

@router.patch("/officers/{id}/deactivate")
async def deactivate_officer(
    id: uuid.UUID,
    current_org: Organization = Depends(get_current_organization),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Deactivate an officer in the organization."""
    async with uow:
        result = await OrganizationService.deactivate_officer(uow, current_org.id, id)
        await uow.commit()
        return result
