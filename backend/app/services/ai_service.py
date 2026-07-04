import uuid

from app.schemas.ai import AIExplanationResponse
from app.worker.tasks import generate_ai_explanation
from app.core.uow import UnitOfWork
from app.core.exceptions import NotFoundException

class AIService:
    @staticmethod
    async def get_explanation(uow: UnitOfWork, applicant_id: uuid.UUID) -> AIExplanationResponse:
        score_result = await uow.score_results.get_by_applicant(uow.db, applicant_id)
        if not score_result:
            raise NotFoundException("Score not found. Generate score first.")
            
        explanation = await uow.ai_explanations.get_by_score_result(uow.db, score_result.id)
        if not explanation:
            # Trigger background generation
            generate_ai_explanation.delay(str(score_result.id))
            raise NotFoundException("Explanation not yet generated. Generation started.")
            
        return explanation
