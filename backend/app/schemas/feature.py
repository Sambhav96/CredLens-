from pydantic import BaseModel
from typing import Optional, Any
import uuid
from datetime import datetime

class FeatureSnapshotResponse(BaseModel):
    id: uuid.UUID
    applicant_id: uuid.UUID
    income_consistency: Optional[float]
    cashflow_volatility: Optional[float]
    expense_income_ratio: Optional[float]
    utility_punctuality: Optional[float]
    gig_earnings_trend: Optional[float]
    account_age_proxy: Optional[float]
    raw_metrics: Optional[Any]
    created_at: datetime
    
    model_config = {"from_attributes": True}
