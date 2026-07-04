from pydantic import BaseModel, ConfigDict, Field
from typing import Optional
import uuid
from datetime import datetime, date
from app.models.applicant import EmploymentType, KYCStatus

class ApplicantProfileBase(BaseModel):
    full_name: Optional[str] = Field(None, min_length=1, max_length=100)
    dob: Optional[date] = None
    phone: Optional[str] = Field(None, max_length=20)
    address: Optional[str] = Field(None, max_length=255)
    employment_type: Optional[EmploymentType] = None
    monthly_income: Optional[float] = Field(None, ge=0)
    occupation: Optional[str] = Field(None, max_length=100)

class ApplicantProfileCreate(ApplicantProfileBase):
    pass

class ApplicantProfileUpdate(ApplicantProfileBase):
    pass

class ApplicantProfileResponse(ApplicantProfileBase):
    id: uuid.UUID
    user_id: uuid.UUID
    organization_id: Optional[uuid.UUID] = None
    kyc_status: KYCStatus
    is_deleted: bool
    created_at: datetime
    updated_at: datetime
    
    # Computed fields
    completeness_score: int
    
    model_config = ConfigDict(from_attributes=True)
