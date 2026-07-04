"""
providers/email.py — Email provider implementations.
"""
import logging
import httpx
from typing import Literal

from app.core.config import settings
from app.core.exceptions import BadRequestException

logger = logging.getLogger(__name__)

OTPPurpose = Literal["EMAIL_VERIFICATION", "PASSWORD_RESET", "INVITATION_ACCEPT"]

class BrevoProvider:
    """Production email delivery using Brevo (formerly Sendinblue) API."""

    BASE_URL = "https://api.brevo.com/v3/smtp/email"

    @staticmethod
    async def health_check() -> bool:
        """Verifies the Brevo API key by pinging the account endpoint."""
        # Check if the user is still using the RESEND_API_KEY variable for Brevo
        api_key = settings.RESEND_API_KEY
        if not api_key:
            return False
            
        headers = {
            "api-key": api_key,
        }
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                resp = await client.get("https://api.brevo.com/v3/account", headers=headers)
                return resp.status_code == 200
        except Exception as e:
            logger.error("Brevo health check failed: %s", str(e))
            return False

    @staticmethod
    async def send_otp(email: str, otp: str, purpose: OTPPurpose) -> None:
        """
        Delivers the OTP via Brevo email API.
        Raises BadRequestException on delivery failure.
        """
        api_key = settings.RESEND_API_KEY
        if not api_key:
            logger.warning("Brevo API key not set. Mocking email delivery to %s", email)
            logger.info("MOCK EMAIL OTP for %s: %s", email, otp)
            return

        subject_map = {
            "EMAIL_VERIFICATION": "Verify your CreditSight+ account",
            "PASSWORD_RESET": "Reset your CreditSight+ password",
            "INVITATION_ACCEPT": "Accept your CreditSight+ invitation",
        }
        subject = subject_map.get(purpose, "Your CreditSight+ OTP")

        html_body = f"""
        <div style="font-family: sans-serif; max-width: 480px; margin: auto; padding: 24px; border-radius: 8px; border: 1px solid #e5e7eb;">
          <h2 style="color: #1e293b;">CreditSight+</h2>
          <p>Hello,</p>
          <p>Your one-time verification code is:</p>
          <div style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #6366f1; margin: 24px 0;">
            {otp}
          </div>
          <p>This code expires in <strong>10 minutes</strong>.</p>
          <p>If you did not request this, please ignore this email.</p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
          <p style="color: #6b7280; font-size: 12px;">CreditSight+ &bull; Fintech Credit Intelligence</p>
        </div>
        """

        payload = {
            "sender": {"email": settings.RESEND_FROM_EMAIL, "name": "CreditSight+"},
            "to": [{"email": email}],
            "subject": subject,
            "htmlContent": html_body,
        }

        headers = {
            "api-key": api_key,
            "Content-Type": "application/json",
        }

        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.post(
                    BrevoProvider.BASE_URL,
                    json=payload,
                    headers=headers,
                )
                resp.raise_for_status()
                logger.info("OTP email sent to %s (purpose=%s) via Brevo", email, purpose)
        except httpx.HTTPError as e:
            logger.error("Failed to send OTP email to %s: %s", email, str(e))
            raise BadRequestException(
                "Email delivery failed. Please try again later."
            )
