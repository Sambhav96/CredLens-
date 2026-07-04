from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional
import uuid

# Import Repositories
from app.repositories.auth_repository import UserRepository, RefreshTokenRepository, SessionRepository
from app.repositories.organization_repository import OrganizationRepository, InvitationRepository, OfficerProfileRepository
from app.repositories.applicant_repository import ApplicantProfileRepository
from app.repositories.document_repository import FinancialRecordRepository, DocumentChunkRepository
from app.repositories.feature_repository import FeatureSnapshotRepository
from app.repositories.scoring_repository import ScoreResultRepository, ScoreHistoryRepository
from app.repositories.ai_repository import AIExplanationRepository
from app.repositories.chat_repository import ChatSessionRepository, ChatMessageRepository
from app.repositories.notification_repository import NotificationRepository
from app.repositories.officer_repository import OfficerActionRepository, SavedFilterRepository
from app.repositories.analytics_repository import AnalyticsSnapshotRepository
from app.repositories.audit_repository import AuditRepository
from app.repositories.otp_repository import OTPRepository

class UnitOfWork:
    def __init__(self, db: AsyncSession, tenant_id: Optional[uuid.UUID] = None):
        self.db = db
        self.tenant_id = tenant_id # For RLS/scoping if needed
        
        # Instantiate repositories bound to this UoW/session
        self.users = UserRepository()
        self.refresh_tokens = RefreshTokenRepository()
        self.sessions = SessionRepository()
        self.organizations = OrganizationRepository()
        self.invitations = InvitationRepository()
        self.officer_profiles = OfficerProfileRepository()
        self.applicants = ApplicantProfileRepository()
        self.documents = FinancialRecordRepository()
        self.document_chunks = DocumentChunkRepository()
        self.features = FeatureSnapshotRepository()
        self.score_results = ScoreResultRepository()
        self.score_history = ScoreHistoryRepository()
        self.ai_explanations = AIExplanationRepository()
        self.chat_sessions = ChatSessionRepository()
        self.chat_messages = ChatMessageRepository()
        self.notifications = NotificationRepository()
        self.officer_actions = OfficerActionRepository()
        self.saved_filters = SavedFilterRepository()
        self.analytics = AnalyticsSnapshotRepository()
        self.audit = AuditRepository()
        self.otps = OTPRepository()

    async def __aenter__(self):
        return self

    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if exc_type is not None:
            await self.rollback()

    async def commit(self):
        await self.db.commit()

    async def rollback(self):
        await self.db.rollback()
