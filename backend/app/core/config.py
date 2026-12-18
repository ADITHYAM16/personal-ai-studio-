"""Application configuration loaded from environment variables."""
from functools import lru_cache
from pathlib import Path
import os
from dotenv import load_dotenv
from pydantic import BaseModel

BASE_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BASE_DIR / ".env")


class Settings(BaseModel):
    app_name: str = "Personal AI Studio API"
    app_version: str = "1.0.0"

    supabase_url: str = os.getenv("SUPABASE_URL", "").strip()
    supabase_anon_key: str = os.getenv("SUPABASE_ANON_KEY", "").strip()
    supabase_service_role_key: str = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()

    ai_provider: str = os.getenv("AI_PROVIDER", "gemini").strip().lower()
    gemini_api_key: str = os.getenv("GEMINI_API_KEY", "").strip()
    gemini_model: str = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()
    openai_api_key: str = os.getenv("OPENAI_API_KEY", "").strip()

    frontend_url: str = os.getenv("FRONTEND_URL", "http://localhost:5173").strip()
    max_upload_size_mb: int = int(os.getenv("MAX_UPLOAD_SIZE_MB", "25"))

    source_uploads_bucket: str = "source-uploads"
    generated_documents_bucket: str = "generated-documents"

    @property
    def max_upload_bytes(self) -> int:
        return self.max_upload_size_mb * 1024 * 1024

    @property
    def cors_origins(self) -> list[str]:
        origins = {self.frontend_url, "http://localhost:5173", "http://127.0.0.1:5173"}
        return [o for o in origins if o]


@lru_cache
def get_settings() -> Settings:
    return Settings()
