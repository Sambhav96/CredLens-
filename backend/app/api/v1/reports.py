from fastapi import APIRouter, Depends, BackgroundTasks
from pydantic import BaseModel
import uuid

from app.api.dependencies.auth import require_role
from app.api.dependencies.uow import get_uow
from app.core.uow import UnitOfWork
from app.models.user import User
from app.worker.tasks import generate_report_file

router = APIRouter()

class ReportExportResponse(BaseModel):
    message: str
    task_id: str

@router.get("/export/analytics", response_model=ReportExportResponse)
async def export_analytics_report(
    format: str = "csv",
    uow: UnitOfWork = Depends(get_uow),
    current_user: User = Depends(require_role("admin"))
):
    """
    Trigger async generation of portfolio analytics report (CSV or PDF).
    """
    # Trigger Celery task
    org_id = getattr(current_user, 'organization_id', None)
    task = generate_report_file.delay(str(org_id), format)
    return ReportExportResponse(
        message="Report generation started in background.",
        task_id=str(task.id)
    )
