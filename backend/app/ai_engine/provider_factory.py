"""Replaceable AI model provider factory."""
from app.ai_engine.model_client import BaseModelClient, GeminiModelClient
from app.core.config import get_settings
from app.core.exceptions import BadRequestError


def get_model_client(provider_override: str | None = None) -> BaseModelClient:
    settings = get_settings()
    provider = (provider_override or settings.ai_provider or "gemini").lower()
    if provider == "gemini":
        return GeminiModelClient(
            api_key=settings.gemini_api_key,
            model_name=settings.gemini_model,
        )
    raise BadRequestError(f"Unsupported AI provider '{provider}'. Configure AI_PROVIDER=gemini.")
