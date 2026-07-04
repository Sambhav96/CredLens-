from pydantic import BaseModel
from typing import Optional
import uuid
from datetime import datetime

class AIExplanationResponse(BaseModel):
    id: uuid.UUID
    score_result_id: uuid.UUID
    applicant_narrative: str
    officer_narrative: str
    created_at: datetime
    
    model_config = {"from_attributes": True}
