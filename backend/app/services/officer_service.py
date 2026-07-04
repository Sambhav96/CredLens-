import uuid

from app.schemas.officer import OfficerActionCreate, OfficerActionResponse, ApplicantComparisonResponse
from app.models.organization import OfficerProfile
from app.core.uow import UnitOfWork
from app.core.exceptions import NotFoundException

from fastapi_pagination.ext.sqlalchemy import paginate

class OfficerService:
    @staticmethod
    async def get_queue(uow: UnitOfWork, officer: OfficerProfile):
        query = uow.applicants.get_query_by_organization(officer.organization_id)
        return await paginate(uow.db, query)

    @staticmethod
    async def record_decision(uow: UnitOfWork, applicant_id: uuid.UUID, action: OfficerActionCreate, officer: OfficerProfile) -> OfficerActionResponse:
        applicant = await uow.applicants.get(uow.db, applicant_id)
        if not applicant or applicant.organization_id != officer.organization_id:
            raise NotFoundException("Applicant not found")
            
        score = await uow.score_results.get_by_applicant(uow.db, applicant_id)
        metadata = {"score": score.score, "risk_tier": score.risk_tier.value} if score else {}
        
        officer_action = await uow.officer_actions.create(uow.db, {
            "officer_id": officer.user_id,
            "applicant_id": applicant_id,
            "decision": action.decision,
            "notes": action.notes,
            "metadata_snapshot": metadata
        })
        return officer_action

    @staticmethod
    async def compare_applicants(uow: UnitOfWork, applicant_ids: list[uuid.UUID], officer: OfficerProfile) -> list[ApplicantComparisonResponse]:
        results = []
        for aid in applicant_ids:
            applicant = await uow.applicants.get(uow.db, aid)
            if applicant and applicant.organization_id == officer.organization_id:
                score = await uow.score_results.get_by_applicant(uow.db, aid)
                results.append(ApplicantComparisonResponse(
                    applicant=applicant,
                    score=score
                ))
        return results
