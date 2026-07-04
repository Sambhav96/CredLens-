import pytest
import uuid
from datetime import datetime, timedelta, timezone
from unittest.mock import AsyncMock, patch

from app.services.otp_service import OTPService, OTP_RATE_LIMIT_PER_HOUR, OTP_EXPIRY_MINUTES, OTP_MAX_ATTEMPTS
from app.models.user import OTPVerification, OTPPurpose
from app.core.exceptions import BadRequestException, ForbiddenException, NotFoundException
from app.core.security import get_password_hash

pytestmark = pytest.mark.asyncio

@pytest.fixture
def mock_uow():
    uow = AsyncMock()
    uow.otps = AsyncMock()
    return uow

async def test_create_otp_success(mock_uow):
    mock_uow.otps.get_by_email_and_purpose.return_value = None
    
    with patch("app.services.otp_service.redis_client") as mock_redis:
        mock_redis.get.return_value = None
        
        email = "test@example.com"
        purpose = OTPPurpose.EMAIL_VERIFICATION
        
        plaintext = await OTPService.create_otp(mock_uow, email, purpose)
        
        assert len(plaintext) == 6
        mock_uow.otps.create.assert_called_once()
        args, kwargs = mock_uow.otps.create.call_args
        created_data = args[1]
        assert created_data["email"] == email
        assert created_data["purpose"] == purpose
        assert created_data["attempt_count"] == 0

async def test_create_otp_rate_limit(mock_uow):
    with patch("app.services.otp_service.redis_client") as mock_redis:
        # Simulate hit hourly limit
        mock_redis.get.side_effect = [None, str(OTP_RATE_LIMIT_PER_HOUR)]
        
        email = "test@example.com"
        purpose = OTPPurpose.PASSWORD_RESET
        
        with pytest.raises(BadRequestException, match="Maximum OTP requests reached"):
            await OTPService.create_otp(mock_uow, email, purpose)

async def test_verify_otp_success(mock_uow):
    plaintext = "123456"
    hashed = get_password_hash(plaintext)
    
    otp_record = OTPVerification(
        id=uuid.uuid4(),
        email="test@example.com",
        otp_hash=hashed,
        purpose=OTPPurpose.EMAIL_VERIFICATION,
        attempt_count=0,
        expires_at=datetime.now(timezone.utc) + timedelta(minutes=5)
    )
    mock_uow.otps.get_by_email_and_purpose.return_value = otp_record
    
    result = await OTPService.verify_otp(mock_uow, "test@example.com", plaintext, OTPPurpose.EMAIL_VERIFICATION)
    
    assert result is True
    mock_uow.otps.delete.assert_called_once_with(mock_uow.db, otp_record.id)

async def test_verify_otp_expired(mock_uow):
    plaintext = "123456"
    hashed = get_password_hash(plaintext)
    
    otp_record = OTPVerification(
        id=uuid.uuid4(),
        email="test@example.com",
        otp_hash=hashed,
        purpose=OTPPurpose.EMAIL_VERIFICATION,
        attempt_count=0,
        expires_at=datetime.now(timezone.utc) - timedelta(minutes=1) # Expired
    )
    mock_uow.otps.get_by_email_and_purpose.return_value = otp_record
    
    with pytest.raises(BadRequestException, match="OTP has expired"):
        await OTPService.verify_otp(mock_uow, "test@example.com", plaintext, OTPPurpose.EMAIL_VERIFICATION)
        
    mock_uow.otps.delete.assert_called_once_with(mock_uow.db, otp_record.id)

async def test_verify_otp_max_attempts(mock_uow):
    plaintext = "123456"
    hashed = get_password_hash(plaintext)
    
    otp_record = OTPVerification(
        id=uuid.uuid4(),
        email="test@example.com",
        otp_hash=hashed,
        purpose=OTPPurpose.EMAIL_VERIFICATION,
        attempt_count=OTP_MAX_ATTEMPTS, # Max attempts
        expires_at=datetime.now(timezone.utc) + timedelta(minutes=5)
    )
    mock_uow.otps.get_by_email_and_purpose.return_value = otp_record
    
    with pytest.raises(ForbiddenException, match="Maximum OTP attempts exceeded"):
        await OTPService.verify_otp(mock_uow, "test@example.com", plaintext, OTPPurpose.EMAIL_VERIFICATION)
