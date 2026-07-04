from pydantic import BaseModel, ConfigDict
from typing import Dict, Any, List
from datetime import datetime
import uuid

class AnalyticsSnapshotResponse(BaseModel):
    id: uuid.UUID
    organization_id: uuid.UUID | None = None
    total_applicants: int
    total_officers: int
    risk_distribution: Dict[str, int]
    approval_rates: Dict[str, int]
    trends: Dict[str, Any]
    generated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)
