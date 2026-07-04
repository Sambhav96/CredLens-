from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
import uuid
from datetime import datetime

class ChatMessageResponse(BaseModel):
    id: uuid.UUID
    session_id: uuid.UUID
    role: str
    content: str
    citations: Optional[Dict[str, Any]]
    created_at: datetime
    
    model_config = {"from_attributes": True}

class ChatSessionResponse(BaseModel):
    id: uuid.UUID
    applicant_id: uuid.UUID
    organization_id: uuid.UUID
    officer_id: uuid.UUID
    title: Optional[str]
    created_at: datetime
    updated_at: datetime
    messages: List[ChatMessageResponse] = []
    
    model_config = {"from_attributes": True}

class ChatMessageCreate(BaseModel):
    content: str = Field(..., min_length=1, max_length=5000)
