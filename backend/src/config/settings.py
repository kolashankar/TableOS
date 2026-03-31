from pydantic_settings import BaseSettings
from typing import List
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent.parent

class Settings(BaseSettings):
    # Database
    database_url: str = "postgresql://tableos_user:tableos_pass@localhost:5432/tableos_db"
    
    # Redis
    redis_url: str = "redis://localhost:6379/0"
    
    # JWT
    jwt_secret_key: str
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 15
    refresh_token_expire_days: int = 7
    
    # CORS
    cors_origins: str = "http://localhost:3000,http://localhost:8001"
    
    # Razorpay
    razorpay_key_id: str
    razorpay_key_secret: str
    
    # Mock Services
    msg91_auth_key: str = "mock_msg91_key"
    resend_api_key: str = "mock_resend_key"
    google_maps_api_key: str = "mock_google_maps_key"
    fcm_server_key: str = "mock_fcm_key"
    whatsapp_token: str = "mock_whatsapp_token"
    
    # OpenAI
    openai_api_key: str = ""
    
    # Storage
    r2_account_id: str = "mock_r2_account"
    r2_access_key_id: str = "mock_r2_access"
    r2_secret_access_key: str = "mock_r2_secret"
    r2_bucket_name: str = "tableos-uploads"
    
    # App
    environment: str = "development"
    backend_url: str = "http://localhost:8001"
    
    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.cors_origins.split(",")]
    
    class Config:
        env_file = str(BASE_DIR / ".env")
        case_sensitive = False

settings = Settings()