from fastapi import APIRouter, Depends
from typing import Dict, Any

from app.api.dependencies.auth import require_role
from app.api.dependencies.uow import get_uow
from app.core.uow import UnitOfWork
from app.models.user import User
from app.schemas.admin import AnalyticsSnapshotResponse
from app.services.admin_service import AdminAnalyticsService

router = APIRouter()

@router.get("/analytics/overview", response_model=AnalyticsSnapshotResponse)
async def get_analytics_overview(
    uow: UnitOfWork = Depends(get_uow),
    current_user: User = Depends(require_role("admin"))
):
    """
    Get portfolio analytics overview. Scoped to the admin's organization,
    or platform-wide if they are a super-admin (no org).
    """
    org_id = getattr(current_user, 'organization_id', None)
    return await AdminAnalyticsService.get_overview(uow, org_id)

@router.get("/analytics/risk-distribution", response_model=Dict[str, int])
async def get_risk_distribution(
    uow: UnitOfWork = Depends(get_uow),
    current_user: User = Depends(require_role("admin"))
):
    org_id = getattr(current_user, 'organization_id', None)
    snapshot = await AdminAnalyticsService.get_overview(uow, org_id)
    return snapshot.risk_distribution

@router.get("/analytics/trends", response_model=Dict[str, Any])
async def get_trends(
    uow: UnitOfWork = Depends(get_uow),
    current_user: User = Depends(require_role("admin"))
):
    org_id = getattr(current_user, 'organization_id', None)
    snapshot = await AdminAnalyticsService.get_overview(uow, org_id)
    return snapshot.trends

@router.get("/analytics/approval-rates", response_model=Dict[str, int])
async def get_approval_rates(
    uow: UnitOfWork = Depends(get_uow),
    current_user: User = Depends(require_role("admin"))
):
    org_id = getattr(current_user, 'organization_id', None)
    snapshot = await AdminAnalyticsService.get_overview(uow, org_id)
    return snapshot.approval_rates
