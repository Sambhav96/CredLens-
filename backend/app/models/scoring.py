import uuid
import enum
from datetime import datetime
from sqlalchemy import String, DateTime, ForeignKey, Enum, Float, JSON, Integer, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base

class RiskTier(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"

class ScoreResult(Base):
    __tablename__ = "score_results"
    
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    applicant_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("applicant_profiles.id", ondelete="RESTRICT"), nullable=False, unique=True)
    organization_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("organizations.id", ondelete="RESTRICT"), nullable=True, index=True)
    
    score: Mapped[int] = mapped_column(Integer, nullable=False)
    risk_tier: Mapped[RiskTier] = mapped_column(Enum(RiskTier), nullable=False)
    confidence_score: Mapped[float] = mapped_column(Float, nullable=False)
    model_version: Mapped[str] = mapped_column(String, nullable=False)
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    applicant = relationship("ApplicantProfile", lazy="selectin")
    history: Mapped[list["ScoreHistory"]] = relationship("ScoreHistory", back_populates="score_result", cascade="all, delete-orphan")
    feature_breakdown: Mapped["FeatureBreakdown"] = relationship("FeatureBreakdown", back_populates="score_result", uselist=False, cascade="all, delete-orphan")

class ScoreHistory(Base):
    __tablename__ = "score_history"
    
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    score_result_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("score_results.id", ondelete="CASCADE"), nullable=False, index=True)
    
    score: Mapped[int] = mapped_column(Integer, nullable=False)
    risk_tier: Mapped[RiskTier] = mapped_column(Enum(RiskTier), nullable=False)
    model_version: Mapped[str] = mapped_column(String, nullable=False)
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    score_result: Mapped["ScoreResult"] = relationship("ScoreResult", back_populates="history")

class FeatureBreakdown(Base):
    __tablename__ = "feature_breakdowns"
    
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    score_result_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("score_results.id", ondelete="CASCADE"), nullable=False, unique=True)
    
    shap_values: Mapped[dict] = mapped_column(JSON, nullable=False)
    top_positive_features: Mapped[dict] = mapped_column(JSON, nullable=False)
    top_negative_features: Mapped[dict] = mapped_column(JSON, nullable=False)
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    score_result: Mapped["ScoreResult"] = relationship("ScoreResult", back_populates="feature_breakdown")
