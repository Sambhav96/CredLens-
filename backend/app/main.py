from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from app.core.limiter import limiter
from app.core.config import settings, validate_environment
from app.api.v1.auth import router as auth_router
from app.api.v1.organizations import router as org_router
from app.api.v1.applicants import router as applicant_router
from app.api.v1.documents import router as document_router
from app.api.v1.applicants import router as applicants_router
from app.api.v1.documents import router as documents_router
from app.api.v1.features import router as features_router
from app.api.v1.scores import router as scores_router
from app.api.v1.ai import router as ai_router
from app.api.v1.chat import router as chat_router
from app.api.v1.simulator import router as simulator_router
from app.api.v1.notifications import router as notifications_router
from app.api.v1.officers import router as officers_router
from app.api.v1.admin import router as admin_router
from app.api.v1.audit import router as audit_router
from app.api.v1.reports import router as reports_router
from app.api.v1.ws import router as ws_router
from fastapi_pagination import add_pagination
from app.core.openapi import error_responses
from app.core.ws_manager import ws_manager

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Validate environment first
    validate_environment()
    # Startup
    await ws_manager.startup()
    yield
    # Shutdown
    await ws_manager.shutdown()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Set up CORS
if settings.BACKEND_CORS_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[str(origin) for origin in settings.BACKEND_CORS_ORIGINS],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    return response

# Include Routers
app.include_router(auth_router, prefix=f"{settings.API_V1_STR}/auth", tags=["auth"], responses=error_responses)
app.include_router(org_router, prefix=f"{settings.API_V1_STR}/orgs", tags=["organizations"], responses=error_responses)
app.include_router(applicants_router, prefix=f"{settings.API_V1_STR}/applicants", tags=["applicants"], responses=error_responses)
app.include_router(officers_router, prefix=f"{settings.API_V1_STR}/officers", tags=["officers"], responses=error_responses)
app.include_router(documents_router, prefix=f"{settings.API_V1_STR}/applicants/{{applicant_id}}/records", tags=["documents"], responses=error_responses)
app.include_router(features_router, prefix=f"{settings.API_V1_STR}/applicants/{{applicant_id}}/features", tags=["features"], responses=error_responses)
app.include_router(scores_router, prefix=f"{settings.API_V1_STR}/scores", tags=["scores"], responses=error_responses)
app.include_router(ai_router, prefix=f"{settings.API_V1_STR}/ai", tags=["ai"], responses=error_responses)
app.include_router(chat_router, prefix=f"{settings.API_V1_STR}/chat", tags=["chat"], responses=error_responses)
app.include_router(notifications_router, prefix=f"{settings.API_V1_STR}/notifications", tags=["notifications"], responses=error_responses)
app.include_router(simulator_router, prefix=f"{settings.API_V1_STR}/simulator", tags=["simulator"], responses=error_responses)
app.include_router(admin_router, prefix=f"{settings.API_V1_STR}/admin", tags=["admin"], responses=error_responses)
app.include_router(audit_router, prefix=f"{settings.API_V1_STR}/audit", tags=["audit"], responses=error_responses)
app.include_router(reports_router, prefix=f"{settings.API_V1_STR}/reports", tags=["reports"], responses=error_responses)
app.include_router(ws_router, prefix="/ws", tags=["websockets"])

from fastapi.responses import JSONResponse
from app.core.exceptions import (
    DomainException, NotFoundException, UnauthorizedException, ForbiddenException, BadRequestException
)
from pydantic import BaseModel, Field
from typing import Optional, Any
from app.schemas.error import ErrorResponse

@app.exception_handler(NotFoundException)
async def not_found_exception_handler(request: Request, exc: NotFoundException):
    return JSONResponse(status_code=404, content=ErrorResponse(code="not_found", message=exc.detail).model_dump())

@app.exception_handler(UnauthorizedException)
async def unauthorized_exception_handler(request: Request, exc: UnauthorizedException):
    return JSONResponse(status_code=401, content=ErrorResponse(code="unauthorized", message=exc.detail).model_dump())

@app.exception_handler(ForbiddenException)
async def forbidden_exception_handler(request: Request, exc: ForbiddenException):
    return JSONResponse(status_code=403, content=ErrorResponse(code="forbidden", message=exc.detail).model_dump())

@app.exception_handler(BadRequestException)
async def bad_request_exception_handler(request: Request, exc: BadRequestException):
    return JSONResponse(status_code=400, content=ErrorResponse(code="bad_request", message=exc.detail).model_dump())

@app.exception_handler(DomainException)
async def domain_exception_handler(request: Request, exc: DomainException):
    return JSONResponse(status_code=500, content=ErrorResponse(code="internal_error", message=exc.detail).model_dump())

from sqlalchemy import text
from app.core.database import AsyncSessionLocal
from app.core.redis_client import redis_client
from app.providers.llm import GeminiProvider, OpenRouterProvider
from app.providers.email import BrevoProvider
from app.providers.supabase_provider import supabase_provider

@app.get("/health")
async def health_check():
    # 1. Database
    db_status = "healthy"
    try:
        async with AsyncSessionLocal() as session:
            await session.execute(text("SELECT 1"))
    except Exception:
        db_status = "unhealthy"

    # 2. Redis
    redis_status = "healthy"
    try:
        if not await redis_client.ping():
            redis_status = "unhealthy"
    except Exception:
        redis_status = "unhealthy"

    # 3. Gemini
    try:
        gemini_status = "healthy" if await GeminiProvider().health_check() else "unhealthy"
    except Exception:
        gemini_status = "unhealthy"

    # 4. OpenRouter
    try:
        openrouter_status = "healthy" if await OpenRouterProvider().health_check() else "unhealthy"
    except Exception:
        openrouter_status = "unhealthy"

    # 5. Brevo
    try:
        brevo_status = "healthy" if await BrevoProvider.health_check() else "unhealthy"
    except Exception:
        brevo_status = "unhealthy"

    # 6. Supabase Storage/Auth
    try:
        supabase_status = "healthy" if await supabase_provider.health_check() else "unhealthy"
    except Exception:
        supabase_status = "unhealthy"

    return {
        "database": db_status,
        "redis": redis_status,
        "gemini": gemini_status,
        "openrouter": openrouter_status,
        "brevo": brevo_status,
        "supabase": supabase_status
    }

add_pagination(app)
