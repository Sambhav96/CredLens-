from fastapi import Depends
from app.api.dependencies.uow import get_uow
from app.core.uow import UnitOfWork
from app.core.exceptions import ForbiddenException
from app.api.dependencies.auth import get_current_user
from app.models.user import User
from app.models.organization import Organization, OfficerProfile

async def get_current_officer(
    current_user: User = Depends(get_current_user),
    uow: UnitOfWork = Depends(get_uow)
) -> OfficerProfile:
    officer = await uow.officer_profiles.get_by_user_id(uow.db, current_user.id)
    if not officer:
        raise ForbiddenException("User is not an officer in any organization")
    if not officer.is_active:
        raise ForbiddenException("Officer profile is deactivated")
    return officer

async def get_current_organization(
    officer: OfficerProfile = Depends(get_current_officer),
    uow: UnitOfWork = Depends(get_uow)
) -> Organization:
    org = await uow.organizations.get(uow.db, officer.organization_id)
    if not org or not org.is_active:
        raise ForbiddenException("Organization is inactive or not found")
    return org
