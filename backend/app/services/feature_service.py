import uuid

from app.schemas.feature import FeatureSnapshotResponse
from app.worker.tasks import extract_features
from app.core.uow import UnitOfWork
from app.core.exceptions import NotFoundException

class FeatureService:
    @staticmethod
    async def get_latest_features(uow: UnitOfWork, applicant_id: uuid.UUID) -> dict:
        applicant = await uow.applicants.get(uow.db, applicant_id)
        if not applicant:
            raise NotFoundException("Applicant not found")
            
        snapshot = await uow.features.get_latest_by_applicant(uow.db, applicant_id)
        if not snapshot:
            # Trigger background task to extract if not exists (or could just return 404)
            extract_features.delay(str(applicant_id))
            raise NotFoundException("Features not yet generated. Extraction started.")
            
        return snapshot
