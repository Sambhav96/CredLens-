from typing import List
import uuid

from app.schemas.audit import AuditLogResponse
from app.core.uow import UnitOfWork

class AuditService:
    @classmethod
    async def get_applicant_timeline(cls, uow: UnitOfWork, applicant_id: uuid.UUID) -> List[AuditLogResponse]:
        logs = await uow.audit.get_timeline_for_entity(uow.db, "applicant", str(applicant_id))
        return [AuditLogResponse.model_validate(log) for log in logs]
