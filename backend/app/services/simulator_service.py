from app.schemas.simulator import SimulationRequest, SimulationResponse
from app.core.uow import UnitOfWork
from app.core.exceptions import NotFoundException

class SimulatorService:
    @staticmethod
    async def run_simulation(uow: UnitOfWork, req: SimulationRequest) -> SimulationResponse:
        applicant = await uow.applicants.get(uow.db, req.applicant_id)
        if not applicant:
            raise NotFoundException("Applicant not found")
            
        current_score_record = await uow.score_results.get_by_applicant(uow.db, req.applicant_id)
        current_score = current_score_record.score if current_score_record else 650
        
        # Simple mocked simulation logic for now
        # In reality, this would construct a modified feature vector and pass it through XGBoost
        delta = 0
        recommendations = []
        
        if req.income_change > 0:
            delta += int(req.income_change * 0.5)
            recommendations.append("Increased income positively impacts score.")
        elif req.income_change < 0:
            delta += int(req.income_change * 0.8)
            recommendations.append("Decreased income negatively impacts score.")
            
        if req.expense_change > 0:
            delta -= int(req.expense_change * 0.6)
            recommendations.append("Higher expenses may reduce your capacity to repay.")
            
        if req.payment_behavior_change > 0:
            delta += 15
            recommendations.append("Improved payment behavior shows reliability.")
            
        predicted = min(max(current_score + delta, 300), 850)
        final_delta = predicted - current_score
        
        if not recommendations:
            recommendations.append("No significant changes recommended based on inputs.")
            
        return SimulationResponse(
            predicted_score=predicted,
            score_delta=final_delta,
            recommendations=recommendations
        )
