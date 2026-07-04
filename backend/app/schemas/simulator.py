from pydantic import BaseModel
from typing import List
import uuid

class SimulationRequest(BaseModel):
    applicant_id: uuid.UUID
    income_change: float = 0.0 # Percentage change e.g. 10.0 for +10%
    expense_change: float = 0.0
    payment_behavior_change: float = 0.0 # Arbitrary unit for now

class SimulationResponse(BaseModel):
    predicted_score: int
    score_delta: int
    recommendations: List[str]
