from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import PostgresDsn, computed_field, SecretStr
from typing import List
import logging
import sys

logger = logging.getLogger(__name__)

class Settings(BaseSettings):
    PROJECT_NAME: str = "CreditSight+ API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Security
    SECRET_KEY: SecretStr
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # CORS
    BACKEND_CORS_ORIGINS: List[str] = ["http://localhost:3000"]
    
    # Database
    POSTGRES_SERVER: str = "localhost"
    POSTGRES_USER: str = "postgres"
    POSTGRES_PASSWORD: str = "postgres"
    POSTGRES_DB: str = "creditsight"
    POSTGRES_PORT: int = 5432
    
    @computed_field
    @property
    def SQLALCHEMY_DATABASE_URI(self) -> str:
        import urllib.parse
        encoded_password = urllib.parse.quote_plus(self.POSTGRES_PASSWORD)
        return f"postgresql+asyncpg://{self.POSTGRES_USER}:{encoded_password}@{self.POSTGRES_SERVER}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"
        
    # Supabase
    SUPABASE_URL: str = ""
    SUPABASE_ANON_KEY: str = ""
    SUPABASE_SERVICE_ROLE_KEY: str = ""
    SUPABASE_STORAGE_BUCKET: str = "documents"
    
    # AI Services
    ANTHROPIC_API_KEY: str = ""
    GEMINI_API_KEY: str = ""
    OPENROUTER_API_KEY: str = ""
    
    # Email Service
    RESEND_API_KEY: str = ""
    RESEND_FROM_EMAIL: str = "noreply@creditsight.app"
    
    # Redis & Celery
    REDIS_HOST: str = "localhost"
    REDIS_PORT: int = 6379
    REDIS_PASSWORD: SecretStr
    
    @computed_field
    @property
    def REDIS_URI(self) -> str:
        if self.REDIS_PASSWORD:
            pwd = self.REDIS_PASSWORD.get_secret_value()
            return f"redis://:{pwd}@{self.REDIS_HOST}:{self.REDIS_PORT}/0"
        return f"redis://{self.REDIS_HOST}:{self.REDIS_PORT}/0"
        
    model_config = SettingsConfigDict(env_file=".env", env_ignore_empty=True, extra="ignore")

settings = Settings()

def validate_environment() -> None:
    """
    Validates all critical environment variables on startup.
    Fails fast if production configurations are missing or insecure.
    """
    errors = []
    
    # 1. JWT Security
    secret = settings.SECRET_KEY.get_secret_value()
    if not secret or len(secret) < 32:
        errors.append("SECRET_KEY must be at least 32 characters long for secure JWT signing.")
    if secret == "replace_me_with_a_secure_random_string_in_production":
        errors.append("SECRET_KEY is using the default template value.")
        
    # 2. AI Providers
    if not settings.GEMINI_API_KEY:
        errors.append("GEMINI_API_KEY is required for the primary AI agent.")
    if not settings.OPENROUTER_API_KEY:
        errors.append("OPENROUTER_API_KEY is required for the fallback AI agent.")
        
    # 3. Email Provider
    if not settings.RESEND_API_KEY:
        errors.append("RESEND_API_KEY is required for OTP and email verification.")
        
    # 4. Storage Provider
    if not settings.SUPABASE_URL or not settings.SUPABASE_SERVICE_ROLE_KEY:
        errors.append("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for document storage.")
        
    # 5. Redis Security
    if not settings.REDIS_PASSWORD or not settings.REDIS_PASSWORD.get_secret_value():
        errors.append("REDIS_PASSWORD is required.")
        
    if errors:
        logger.critical("❌ ENVIRONMENT VALIDATION FAILED:")
        for error in errors:
            logger.critical("   - %s", error)
        # In a strict production environment, we exit the process immediately
        sys.exit(1)
    
    logger.info("✅ Environment validation passed.")
