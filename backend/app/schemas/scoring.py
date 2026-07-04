from pydantic import BaseModel
from typing import Optional, Any, List
import uuid
from datetime import datetime
from app.models.scoring import RiskTier

class FeatureBreakdownResponse(BaseModel):
    shap_values: dict
    top_positive_features: dict
    top_negative_features: dict

class ScoreResultResponse(BaseModel):
    id: uuid.UUID
    applicant_id: uuid.UUID
    score: int
    risk_tier: RiskTier
    confidence_score: float
    model_version: str
    feature_breakdown: Optional[FeatureBreakdownResponse] = None
    created_at: datetime
    updated_at: datetime
    
    model_config = {"from_attributes": True}

class ScoreHistoryResponse(BaseModel):
    id: uuid.UUID
    score_result_id: uuid.UUID
    score: int
    risk_tier: RiskTier
    model_version: str
    created_at: datetime
    
    model_config = {"from_attributes": True}
