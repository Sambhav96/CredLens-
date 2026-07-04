from typing import Optional
import uuid

from app.schemas.admin import AnalyticsSnapshotResponse
from app.models.analytics import AnalyticsSnapshot
from app.core.uow import UnitOfWork

class AdminAnalyticsService:
    @classmethod
    async def get_overview(cls, uow: UnitOfWork, org_id: Optional[uuid.UUID] = None) -> AnalyticsSnapshotResponse:
        snapshot = await uow.analytics.get_latest_for_org(uow.db, org_id)
        if not snapshot:
            # If no snapshot, return empty defaults
            snapshot = AnalyticsSnapshot(
                organization_id=org_id,
                total_applicants=0,
                total_officers=0,
                risk_distribution={},
                approval_rates={},
                trends={}
            )
        return AnalyticsSnapshotResponse.model_validate(snapshot)
