import uuid
import enum
from datetime import datetime
from sqlalchemy import String, DateTime, ForeignKey, Enum, Text, JSON, func, Index
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base

class DecisionType(str, enum.Enum):
    approve = "approve"
    reject = "reject"
    request_info = "request_info"
    flag_for_review = "flag_for_review"

class OfficerAction(Base):
    __tablename__ = "officer_actions"
    
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    officer_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="RESTRICT"), nullable=False, index=True)
    applicant_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("applicant_profiles.id", ondelete="RESTRICT"), nullable=False, index=True)
    organization_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("organizations.id", ondelete="RESTRICT"), nullable=True, index=True)
    
    decision: Mapped[DecisionType] = mapped_column(Enum(DecisionType), nullable=False)
    notes: Mapped[str] = mapped_column(Text, nullable=True)
    metadata_snapshot: Mapped[dict] = mapped_column(JSON, nullable=True) # E.g., the score at the time of decision
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    officer = relationship("User", lazy="selectin")
    applicant = relationship("ApplicantProfile", lazy="selectin")

    __table_args__ = (
        Index("ix_officer_actions_org_applicant", "organization_id", "applicant_id"),
        Index("ix_officer_actions_officer_decision", "officer_id", "decision"),
    )

class SavedFilter(Base):
    __tablename__ = "saved_filters"
    
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    officer_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    
    name: Mapped[str] = mapped_column(String, nullable=False)
    criteria: Mapped[dict] = mapped_column(JSON, nullable=False) # e.g. {"min_score": 700, "status": "pending"}
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
