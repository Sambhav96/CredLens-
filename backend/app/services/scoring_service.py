import uuid

from app.schemas.scoring import ScoreResultResponse, ScoreHistoryResponse
from app.worker.tasks import generate_score
from app.core.uow import UnitOfWork
from app.core.exceptions import NotFoundException
from fastapi_pagination.ext.sqlalchemy import paginate

class ScoringService:
    @staticmethod
    async def get_latest_score(uow: UnitOfWork, applicant_id: uuid.UUID) -> ScoreResultResponse:
        applicant = await uow.applicants.get(uow.db, applicant_id)
        if not applicant:
            raise NotFoundException("Applicant not found")
            
        score_result = await uow.score_results.get_by_applicant(uow.db, applicant_id)
        if not score_result:
            raise NotFoundException("Score not yet generated")
            
        return score_result

    @staticmethod
    async def get_score_history(uow: UnitOfWork, applicant_id: uuid.UUID):
        score_result = await uow.score_results.get_by_applicant(uow.db, applicant_id)
        if not score_result:
            return None
            
        query = uow.score_history.get_query_by_score_result(score_result.id)
        return await paginate(uow.db, query)

    @staticmethod
    async def refresh_score(uow: UnitOfWork, applicant_id: uuid.UUID):
        applicant = await uow.applicants.get(uow.db, applicant_id)
        if not applicant:
            raise NotFoundException("Applicant not found")
            
        # Trigger Celery task to recalculate score
        generate_score.delay(str(applicant_id))
        return {"message": "Score refresh triggered"}
