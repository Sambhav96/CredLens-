import uuid
from datetime import datetime
from sqlalchemy import String, Integer, Float, DateTime, ForeignKey, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import JSONB
from app.models.base import Base

class AnalyticsSnapshot(Base):
    __tablename__ = "analytics_snapshots"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    organization_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("organizations.id"), nullable=True, index=True) # Null for system-wide
    
    # Portfolio Metrics
    total_applicants: Mapped[int] = mapped_column(Integer, default=0)
    total_officers: Mapped[int] = mapped_column(Integer, default=0)
    
    # Risk Distribution (JSON containing count per tier)
    risk_distribution: Mapped[dict] = mapped_column(JSONB, default=dict)
    
    # Approval Rates (JSON containing counts for approve/reject/flag)
    approval_rates: Mapped[dict] = mapped_column(JSONB, default=dict)
    
    # Trend Data (JSON containing historical data points)
    trends: Mapped[dict] = mapped_column(JSONB, default=dict)

    generated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, index=True)

    # Relationships
    organization = relationship("Organization", backref="analytics_snapshots")
