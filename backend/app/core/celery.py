from celery import Celery
from app.core.config import settings

celery_app = Celery(
    "creditsight_worker",
    broker=settings.REDIS_URI,
    backend=settings.REDIS_URI,
    include=["app.worker.tasks"]
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    # Queue routing — isolate workloads by priority and resource type
    task_routes={
        # Document Pipeline
        "parse_document":              {"queue": "critical"},
        "chunk_document":              {"queue": "critical"},
        # ML / Analytics Pipeline
        "extract_transactions":        {"queue": "ml"},
        "extract_features":            {"queue": "ml"},
        "generate_embeddings":         {"queue": "ml"},
        "generate_score":              {"queue": "ml"},
        "generate_shap":               {"queue": "ml"},
        # AI Pipeline
        "generate_ai_explanation":     {"queue": "ai"},
        # Notifications & Email
        "send_otp_email_task":         {"queue": "critical"},
        "dispatch_notification":       {"queue": "critical"},
        # Reports
        "generate_analytics_snapshot": {"queue": "reports"},
        "generate_report_file":        {"queue": "reports"},
        # Dead Letter / Fallback
        "*":                           {"queue": "dlq"},
    },
    # Worker concurrency per queue type (set via CLI: -Q critical -c 4)
    worker_prefetch_multiplier=1,    # Prevent worker from hoarding tasks
    task_acks_late=True,             # Acknowledge only after completion (safer)
    task_reject_on_worker_lost=True, # Re-queue if worker crashes mid-task
    # Soft time limits: warn before hard kill
    task_soft_time_limit=90,         # Raise SoftTimeLimitExceeded after 90s
    task_time_limit=120,             # Hard SIGKILL after 120s (overridden per-task)
    result_expires=3600,             # Clean up results after 1 hour
    broker_connection_retry_on_startup=True,
)
