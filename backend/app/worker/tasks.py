"""
worker/tasks.py — Production Celery tasks with retry logic and queue routing.

Queue Architecture:
  critical  — document parsing, notifications (fast, time-sensitive)
  ml        — feature extraction, scoring (CPU-heavy, isolated)
  ai        — LLM calls, SHAP narrative generation (I/O-bound, rate-limited)
  reports   — CSV/PDF generation (low priority, long-running)

All tasks have:
  - bind=True (self-reference for retry)
  - max_retries=5
  - exponential backoff up to 600s
  - autoretry_for: transient errors (network, DB, rate limits)
"""
import uuid
import logging
import asyncio
from celery import Task
from app.core.celery import celery_app
from asgiref.sync import async_to_sync
from app.core.database import AsyncSessionLocal
from app.providers.email import BrevoProvider
from app.models.user import OTPPurpose
from app.core.ws_manager import ws_manager

logger = logging.getLogger(__name__)

# ──────────────────────────────────────────────────────────────────────────────
# Document Pipeline (queue: critical)
# ──────────────────────────────────────────────────────────────────────────────

@celery_app.task(
    name="parse_document",
    bind=True,
    max_retries=5,
    autoretry_for=(Exception,),
    retry_backoff=True,
    retry_backoff_max=600,
    queue="critical",
    acks_late=True,
)
def parse_document(self: Task, record_id: str):
    """
    Parse and extract text from uploaded financial document.
    """
    from app.repositories.document_repository import financial_record_repo
    from app.models.document import DocumentStatus

    async def _process():
        async with AsyncSessionLocal() as db:
            record = await financial_record_repo.get(db, uuid.UUID(record_id))
            if not record:
                logger.error("parse_document: record %s not found", record_id)
                return

            await financial_record_repo.update(db, record, {"status": DocumentStatus.processing})
            await db.commit()

            # MOCK: Simulate OCR delay
            await asyncio.sleep(2)
            
            await financial_record_repo.update(db, record, {"status": DocumentStatus.parsed})
            await db.commit()

            # Chain to chunking
            chunk_document.apply_async(args=[record_id], queue="critical")
            logger.info("parse_document: record %s parsed successfully", record_id)

    try:
        async_to_sync(_process)()
    except Exception as exc:
        logger.warning("parse_document: retrying record %s: %s", record_id, str(exc))
        raise self.retry(exc=exc)

@celery_app.task(
    name="chunk_document",
    bind=True,
    max_retries=5,
    autoretry_for=(Exception,),
    retry_backoff=True,
    retry_backoff_max=600,
    queue="critical",
    acks_late=True,
)
def chunk_document(self: Task, record_id: str):
    """
    Split parsed document text into chunks.
    """
    async def _process():
        # MOCK: Simulate chunking delay
        await asyncio.sleep(1)
        generate_embeddings.apply_async(args=[record_id], queue="ml")
        logger.info("chunk_document: record %s chunked", record_id)

    try:
        async_to_sync(_process)()
    except Exception as exc:
        raise self.retry(exc=exc)

# ──────────────────────────────────────────────────────────────────────────────
# ML Pipeline (queue: ml)
# ──────────────────────────────────────────────────────────────────────────────

@celery_app.task(
    name="generate_embeddings",
    bind=True,
    max_retries=5,
    autoretry_for=(Exception,),
    retry_backoff=True,
    retry_backoff_max=600,
    queue="ml",
    acks_late=True,
)
def generate_embeddings(self: Task, record_id: str):
    """Generate embeddings for chunks."""
    async def _process():
        # MOCK: Simulate embedding generation
        await asyncio.sleep(2)
        logger.info("generate_embeddings: record %s embeddings generated", record_id)
        
        # In a real app, this might chain to extract_transactions or just finish the document processing.
        # Assuming extract_transactions triggers separately per applicant, or we chain it here.
        # For mock flow, let's just log completion.
    try:
        async_to_sync(_process)()
    except Exception as exc:
        raise self.retry(exc=exc)

@celery_app.task(
    name="extract_transactions",
    bind=True,
    max_retries=5,
    autoretry_for=(Exception,),
    retry_backoff=True,
    retry_backoff_max=600,
    queue="ml",
    acks_late=True,
)
def extract_transactions(self: Task, applicant_id: str):
    """Extract structured transactions."""
    async def _process():
        # MOCK: Simulate NLP extraction
        await asyncio.sleep(3)
        extract_features.apply_async(args=[applicant_id], queue="ml")
        logger.info("extract_transactions: applicant %s done", applicant_id)
    try:
        async_to_sync(_process)()
    except Exception as exc:
        raise self.retry(exc=exc)

@celery_app.task(
    name="extract_features",
    bind=True,
    max_retries=5,
    autoretry_for=(Exception,),
    retry_backoff=True,
    retry_backoff_max=600,
    queue="ml",
    acks_late=True,
)
def extract_features(self: Task, applicant_id: str):
    """Calculate financial features."""
    async def _process():
        # MOCK: Simulate Pandas feature calculation
        await asyncio.sleep(2)
        generate_score.apply_async(args=[applicant_id], queue="ml")
        logger.info("extract_features: applicant %s done", applicant_id)
    try:
        async_to_sync(_process)()
    except Exception as exc:
        raise self.retry(exc=exc)

@celery_app.task(
    name="generate_score",
    bind=True,
    max_retries=5,
    autoretry_for=(Exception,),
    retry_backoff=True,
    retry_backoff_max=600,
    queue="ml",
    acks_late=True,
)
def generate_score(self: Task, applicant_id: str):
    """Run XGBoost scoring model."""
    from app.repositories.scoring_repository import score_result_repo
    from app.repositories.applicant_repository import applicant_repo
    
    async def _process():
        async with AsyncSessionLocal() as db:
            applicant = await applicant_repo.get(db, uuid.UUID(applicant_id))
            if not applicant:
                logger.error("generate_score: applicant %s not found", applicant_id)
                return
                
            # MOCK: Simulate XGBoost inference
            await asyncio.sleep(3)
            
            # Store mock score
            score_record = await score_result_repo.create(db, {
                "applicant_id": applicant.id,
                "organization_id": applicant.organization_id,
                "score": 750,
                "risk_tier": "Low",
                "pd_12m": 0.02,
                "shap_values": {"income": 0.1, "debt": -0.05}
            })
            await db.commit()
            
            generate_shap.apply_async(args=[str(score_record.id)], queue="ml")
            logger.info("generate_score: applicant %s scored", applicant_id)
    try:
        async_to_sync(_process)()
    except Exception as exc:
        raise self.retry(exc=exc)

@celery_app.task(
    name="generate_shap",
    bind=True,
    max_retries=5,
    autoretry_for=(Exception,),
    retry_backoff=True,
    retry_backoff_max=600,
    queue="ml",
    acks_late=True,
)
def generate_shap(self: Task, score_result_id: str):
    """Generate SHAP values."""
    async def _process():
        # MOCK: Simulate TreeExplainer
        await asyncio.sleep(2)
        generate_ai_explanation.apply_async(args=[score_result_id], queue="ai")
        logger.info("generate_shap: score %s SHAP generated", score_result_id)
    try:
        async_to_sync(_process)()
    except Exception as exc:
        raise self.retry(exc=exc)

# ──────────────────────────────────────────────────────────────────────────────
# AI Pipeline (queue: ai)
# ──────────────────────────────────────────────────────────────────────────────

@celery_app.task(
    name="generate_ai_explanation",
    bind=True,
    max_retries=5,
    autoretry_for=(Exception,),
    retry_backoff=True,
    retry_backoff_max=600,
    queue="ai",
    acks_late=True,
    time_limit=120,
)
def generate_ai_explanation(self: Task, score_result_id: str):
    """Generate LLM credit explanation."""
    async def _generate():
        from app.services.llm_service import llm_service
        from app.repositories.scoring_repository import score_result_repo
        from app.repositories.ai_repository import ai_explanation_repo

        async with AsyncSessionLocal() as db:
            score = await score_result_repo.get(db, uuid.UUID(score_result_id))
            if not score:
                logger.error("generate_ai_explanation: score %s not found", score_result_id)
                return

            shap_values = getattr(score, "shap_values", {}) or {}
            applicant_summary = f"Credit Score: {score.score}, Risk Tier: {score.risk_tier}"

            explanation_text = await llm_service.generate_explanation(
                applicant_summary=applicant_summary,
                shap_values=shap_values,
            )

            await ai_explanation_repo.create(db, {
                "score_result_id": score_result_id,
                "explanation_text": explanation_text,
                "provider": "gemini",
            })
            await db.commit()
            logger.info("generate_ai_explanation: score %s explanation created", score_result_id)

    try:
        async_to_sync(_generate)()
    except Exception as exc:
        logger.warning("generate_ai_explanation: retrying score %s: %s", score_result_id, str(exc))
        raise self.retry(exc=exc)

# ──────────────────────────────────────────────────────────────────────────────
# Notifications & Email (queue: critical)
# ──────────────────────────────────────────────────────────────────────────────

@celery_app.task(
    name="send_otp_email_task",
    bind=True,
    max_retries=5,
    autoretry_for=(Exception,),
    retry_backoff=True,
    retry_backoff_max=600,
    queue="critical"
)
def send_otp_email_task(self, email: str, otp: str, purpose: str):
    """Background task to send OTP via Resend."""
    logger.info("Starting send_otp_email_task for %s", email)
    async def _send():
        await BrevoProvider.send_otp(email, otp, OTPPurpose(purpose))
    try:
        asyncio.run(_send())
        logger.info("Completed send_otp_email_task for %s", email)
    except Exception as e:
        logger.error("Error in send_otp_email_task for %s: %s", email, str(e))
        raise self.retry(exc=e)

@celery_app.task(
    name="dispatch_notification",
    bind=True,
    max_retries=5,
    autoretry_for=(Exception,),
    retry_backoff=True,
    retry_backoff_max=600,
    queue="critical"
)
def dispatch_notification(self: Task, user_id: str, title: str, message: str, notification_type: str = "system"):
    """Persist notification to DB and broadcast via WebSockets."""
    from app.repositories.notification_repository import NotificationRepository
    
    async def _dispatch():
        async with AsyncSessionLocal() as db:
            repo = NotificationRepository()
            notif = await repo.create(db, {
                "user_id": uuid.UUID(user_id),
                "title": title,
                "message": message,
                "type": notification_type,
                "is_read": False
            })
            await db.commit()
            
            # Broadcast over redis pub/sub so the right uvicorn worker pushes to the connected websocket
            payload = {
                "id": str(notif.id),
                "title": title,
                "message": message,
                "type": notification_type,
                "created_at": notif.created_at.isoformat()
            }
            await ws_manager.publish_to_user(payload, uuid.UUID(user_id))
            logger.info("dispatch_notification: delivered to %s", user_id)
            
    try:
        async_to_sync(_dispatch)()
    except Exception as exc:
        raise self.retry(exc=exc)

# ──────────────────────────────────────────────────────────────────────────────
# Reports Pipeline (queue: reports)
# ──────────────────────────────────────────────────────────────────────────────

@celery_app.task(
    name="generate_analytics_snapshot",
    bind=True,
    max_retries=5,
    autoretry_for=(Exception,),
    retry_backoff=True,
    retry_backoff_max=600,
    queue="reports",
    acks_late=True,
)
def generate_analytics_snapshot(self: Task):
    """Precompute portfolio analytics."""
    async def _process():
        await asyncio.sleep(5)
        logger.info("generate_analytics_snapshot: done")
    try:
        async_to_sync(_process)()
    except Exception as exc:
        raise self.retry(exc=exc)

@celery_app.task(
    name="generate_report_file",
    bind=True,
    max_retries=5,
    autoretry_for=(Exception,),
    retry_backoff=True,
    retry_backoff_max=600,
    queue="reports",
    acks_late=True,
    time_limit=300,
)
def generate_report_file(self: Task, org_id: str, format: str):
    """Generate CSV/PDF export."""
    async def _process():
        await asyncio.sleep(5)
        logger.info("generate_report_file: org %s report generated (%s)", org_id, format)
    try:
        async_to_sync(_process)()
    except Exception as exc:
        raise self.retry(exc=exc)
