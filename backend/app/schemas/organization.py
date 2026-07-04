from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
import uuid
from datetime import datetime
from app.models.organization import InvitationStatus

class OrganizationBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=150)
    domain: Optional[str] = Field(None, max_length=100)

class OrganizationCreate(OrganizationBase):
    pass

class OrganizationUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=150)
    domain: Optional[str] = Field(None, max_length=100)
    is_active: Optional[bool] = None

class OrganizationResponse(OrganizationBase):
    id: uuid.UUID
    is_active: bool
    created_at: datetime
    
    model_config = {"from_attributes": True}

class InvitationCreate(BaseModel):
    email: EmailStr

class InvitationResponse(BaseModel):
    id: uuid.UUID
    organization_id: uuid.UUID
    email: EmailStr
    status: InvitationStatus
    expires_at: datetime
    
    model_config = {"from_attributes": True}

class InvitationAccept(BaseModel):
    token: str = Field(..., max_length=512)
    password: str = Field(..., min_length=8, max_length=128)

class OfficerResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    organization_id: uuid.UUID
    title: Optional[str]
    is_active: bool
    
    model_config = {"from_attributes": True}
