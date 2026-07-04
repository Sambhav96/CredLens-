import uuid
import enum
from datetime import datetime, date
from sqlalchemy import String, Boolean, DateTime, Date, ForeignKey, Enum, Numeric, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, IsDeletedMixin

class EmploymentType(str, enum.Enum):
    gig = "gig"
    informal = "informal"
    small_merchant = "small_merchant"
    employed = "employed"
    unemployed = "unemployed"

class KYCStatus(str, enum.Enum):
    pending = "pending"
    verified = "verified"
    rejected = "rejected"

class ApplicantProfile(Base, IsDeletedMixin):
    __tablename__ = "applicant_profiles"
    
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="RESTRICT"), nullable=False, unique=True)
    organization_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("organizations.id", ondelete="RESTRICT"), nullable=True, index=True)
    
    full_name: Mapped[str] = mapped_column(String, nullable=True)
    dob: Mapped[date] = mapped_column(Date, nullable=True)
    phone: Mapped[str] = mapped_column(String, nullable=True, index=True)
    address: Mapped[str] = mapped_column(String, nullable=True)
    employment_type: Mapped[EmploymentType] = mapped_column(Enum(EmploymentType), nullable=True)
    monthly_income: Mapped[float] = mapped_column(Numeric(10, 2), nullable=True)
    occupation: Mapped[str] = mapped_column(String, nullable=True)
    kyc_status: Mapped[KYCStatus] = mapped_column(Enum(KYCStatus), default=KYCStatus.pending, index=True)
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    user = relationship("User", lazy="selectin")
