import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, ForeignKey, Float, JSON, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base

class FeatureSnapshot(Base):
    __tablename__ = "feature_snapshots"
    
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    applicant_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("applicant_profiles.id", ondelete="RESTRICT"), nullable=False, index=True)
    
    # ML Features
    income_consistency: Mapped[float] = mapped_column(Float, nullable=True)
    cashflow_volatility: Mapped[float] = mapped_column(Float, nullable=True)
    expense_income_ratio: Mapped[float] = mapped_column(Float, nullable=True)
    utility_punctuality: Mapped[float] = mapped_column(Float, nullable=True)
    gig_earnings_trend: Mapped[float] = mapped_column(Float, nullable=True)
    account_age_proxy: Mapped[float] = mapped_column(Float, nullable=True)
    
    raw_metrics: Mapped[dict] = mapped_column(JSON, nullable=True)
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    applicant = relationship("ApplicantProfile")
