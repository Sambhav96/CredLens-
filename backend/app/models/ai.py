import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, ForeignKey, Float, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base

class AIExplanation(Base):
    __tablename__ = "ai_explanations"
    
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    score_result_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("score_results.id", ondelete="CASCADE"), nullable=False, unique=True)
    
    applicant_narrative: Mapped[str] = mapped_column(Text, nullable=False)
    officer_narrative: Mapped[str] = mapped_column(Text, nullable=False)
    
    # Cost tracking
    prompt_tokens: Mapped[int] = mapped_column(default=0)
    completion_tokens: Mapped[int] = mapped_column(default=0)
    total_cost: Mapped[float] = mapped_column(Float, default=0.0)
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    score_result = relationship("ScoreResult")
