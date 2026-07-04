from pydantic import BaseModel, Field
from typing import Optional, Any
import uuid
from datetime import datetime
from app.models.document import DocumentStatus

class FinancialRecordResponse(BaseModel):
    id: uuid.UUID
    applicant_id: uuid.UUID
    filename: str
    file_type: str
    file_size: int
    status: DocumentStatus
    error_message: Optional[str]
    extracted_data: Optional[Any]
    created_at: datetime
    updated_at: datetime
    
    model_config = {"from_attributes": True}
