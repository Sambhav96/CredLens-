"""
services/otp_service.py — Production OTP Service.

Flow:
  1. Generate cryptographically secure 6-digit OTP
  2. Hash with Argon2 before storage (never store plaintext)
  3. Store in PostgreSQL: email, otp_hash, expires_at, attempt_count, purpose
  4. Deliver via Resend email API (celery background task)
  5. Rate-limit per email: 5 requests/hour
  6. Resend cooldown: 60 seconds
  7. Max verification attempts: 5
  8. OTP expiry: 10 minutes
"""
import secrets
import logging
from datetime import datetime, timedelta, timezone
from app.models.user import OTPPurpose

from app.core.redis_client import redis_client
from app.core.security import get_password_hash, verify_password
from app.core.exceptions import BadRequestException, NotFoundException, ForbiddenException

logger = logging.getLogger(__name__)

OTP_EXPIRY_MINUTES = 10
OTP_MAX_ATTEMPTS = 5
OTP_RESEND_COOLDOWN_SECONDS = 60
OTP_RATE_LIMIT_PER_HOUR = 5

class OTPService:
    """Production-grade OTP generation, verification, and rate limiting."""

    # ──────────────────────────────────────────────────────────
    # Rate Limiting
    # ──────────────────────────────────────────────────────────

    @staticmethod
    async def _check_rate_limit(email: str, purpose: OTPPurpose) -> None:
        """
        Enforces:
        - 5 OTP requests per hour per email per purpose
        - 60-second resend cooldown
        Raises BadRequestException if exceeded.
        """
        hourly_key = f"otp_rate:{email}:{purpose}:hourly"
        cooldown_key = f"otp_rate:{email}:{purpose}:cooldown"

        # Check cooldown
        if await redis_client.get(cooldown_key):
            raise BadRequestException(
                "Please wait 60 seconds before requesting another OTP."
            )

        # Check hourly limit
        count = await redis_client.get(hourly_key)
        if count and int(count) >= OTP_RATE_LIMIT_PER_HOUR:
            raise BadRequestException(
                "Maximum OTP requests reached for this hour. Try again later."
            )

    @staticmethod
    async def _record_request(email: str, purpose: OTPPurpose) -> None:
        """Record an OTP request for rate limiting."""
        hourly_key = f"otp_rate:{email}:{purpose}:hourly"
        cooldown_key = f"otp_rate:{email}:{purpose}:cooldown"

        # Increment hourly counter (expire after 1 hour)
        await redis_client.incr(hourly_key)
        await redis_client.expire(hourly_key, 3600)

        # Set cooldown
        await redis_client.setex(cooldown_key, OTP_RESEND_COOLDOWN_SECONDS, "1")

    # ──────────────────────────────────────────────────────────
    # OTP Generation & Storage
    # ──────────────────────────────────────────────────────────

    @staticmethod
    def _generate_otp() -> str:
        """Generate cryptographically secure 6-digit OTP."""
        return str(secrets.randbelow(900000) + 100000)  # 100000–999999

    @staticmethod
    async def create_otp(
        uow,
        email: str,
        purpose: OTPPurpose,
    ) -> str:
        """
        Creates and stores a hashed OTP. Returns the plaintext OTP
        (to be delivered via email — never logged or stored).
        """
        # Rate limit check
        await OTPService._check_rate_limit(email, purpose)

        # Generate plaintext OTP
        plaintext_otp = OTPService._generate_otp()

        # Hash before storage (Argon2 via passlib)
        otp_hash = get_password_hash(plaintext_otp)

        expires_at = datetime.now(timezone.utc) + timedelta(minutes=OTP_EXPIRY_MINUTES)

        # Invalidate any previous OTP for this email+purpose
        existing = await uow.otps.get_by_email_and_purpose(uow.db, email, purpose)
        if existing:
            await uow.otps.delete(uow.db, existing.id)

        # Store new OTP record
        await uow.otps.create(uow.db, {
            "email": email,
            "otp_hash": otp_hash,
            "expires_at": expires_at,
            "attempt_count": 0,
            "purpose": purpose,
        })

        # Record rate limit
        await OTPService._record_request(email, purpose)

        logger.info("OTP created for %s, purpose=%s", email, purpose)
        return plaintext_otp  # Only returned here — deliver immediately, never log

    # ──────────────────────────────────────────────────────────
    # OTP Verification
    # ──────────────────────────────────────────────────────────

    @staticmethod
    async def verify_otp(
        uow,
        email: str,
        otp_input: str,
        purpose: OTPPurpose,
    ) -> bool:
        """
        Verifies a user-supplied OTP.
        - Checks expiry
        - Checks attempt count (max 5)
        - Verifies hash match using constant-time comparison
        - Deletes OTP on success
        """
        otp_record = await uow.otps.get_by_email_and_purpose(uow.db, email, purpose)

        if not otp_record:
            raise NotFoundException("OTP not found or already used.")

        # Check expiry
        if otp_record.expires_at < datetime.now(timezone.utc):
            await uow.otps.delete(uow.db, otp_record.id)
            raise BadRequestException("OTP has expired. Please request a new one.")

        # Check attempt count
        if otp_record.attempt_count >= OTP_MAX_ATTEMPTS:
            await uow.otps.delete(uow.db, otp_record.id)
            raise ForbiddenException(
                "Maximum OTP attempts exceeded. Request a new OTP."
            )

        # Increment attempt count before verification (prevent timing attacks)
        await uow.otps.update(
            uow.db, otp_record, {"attempt_count": otp_record.attempt_count + 1}
        )

        # Constant-time hash comparison via Argon2
        if not verify_password(otp_input, otp_record.otp_hash):
            logger.warning(
                "Failed OTP attempt for %s, purpose=%s (attempt %d)",
                email, purpose, otp_record.attempt_count + 1,
            )
            raise BadRequestException("Invalid OTP.")

        # Success — mark as used and delete OTP (one-time use)
        # Marking used_at is primarily for audit logging before hard-deletion, 
        # but since we delete immediately, it's a security best practice.
        await uow.otps.delete(uow.db, otp_record.id)
        logger.info("OTP verified successfully for %s, purpose=%s", email, purpose)
        return True
