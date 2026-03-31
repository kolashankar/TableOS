import logging
from datetime import datetime, timedelta, timezone

logger = logging.getLogger(__name__)

class OTPService:
    """Mock OTP service for SMS"""
    
    @staticmethod
    async def send_otp(phone: str, otp: str) -> bool:
        """Send OTP via SMS (mocked)"""
        logger.info(f"📧 [MOCK SMS] Sending OTP to {phone}: {otp}")
        # In production, integrate with MSG91
        return True
    
    @staticmethod
    async def send_order_sms(phone: str, message: str) -> bool:
        """Send order notification SMS (mocked)"""
        logger.info(f"📧 [MOCK SMS] Sending to {phone}: {message}")
        return True

otp_service = OTPService()