from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
import uuid
from datetime import datetime
from app.models.officer import DecisionType
from app.schemas.applicant import ApplicantProfileResponse
from app.schemas.scoring import ScoreResultResponse

class OfficerActionCreate(BaseModel):
    decision: DecisionType
    notes: Optional[str] = Field(None, max_length=2000)

class OfficerActionResponse(BaseModel):
    id: uuid.UUID
    officer_id: uuid.UUID
    applicant_id: uuid.UUID
    decision: DecisionType
    notes: Optional[str]
    metadata_snapshot: Optional[Dict[str, Any]]
    created_at: datetime
    
    model_config = {"from_attributes": True}

class SavedFilterCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    criteria: Dict[str, Any]

class SavedFilterResponse(BaseModel):
    id: uuid.UUID
    officer_id: uuid.UUID
    name: str
    criteria: Dict[str, Any]
    created_at: datetime
    
    model_config = {"from_attributes": True}

class CompareApplicantsRequest(BaseModel):
    applicant_ids: List[uuid.UUID]

class ApplicantComparisonResponse(BaseModel):
    applicant: ApplicantProfileResponse
    score: Optional[ScoreResultResponse]
