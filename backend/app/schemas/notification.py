from pydantic import BaseModel
from typing import Optional, List
import uuid
from datetime import datetime
from app.models.notification import NotificationType

class NotificationResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    type: NotificationType
    title: str
    message: str
    seen_at: Optional[datetime]
    read_at: Optional[datetime]
    created_at: datetime
    
    model_config = {"from_attributes": True}

class NotificationUpdate(BaseModel):
    read: bool = True
