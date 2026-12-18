"""Pydantic schemas for AI generation history."""
from datetime import datetime
from typing import Any
from pydantic import BaseModel


class GenerationResponse(BaseModel):
    id: str
    user_id: str
    project_id: str | None = None
    document_id: str | None = None
    prompt: str
    content: dict[str, Any] | None = None
    generation_type: str | None = None
    ai_provider: str | None = None
    model_name: str | None = None
    status: str
    error_message: str | None = None
    created_at: datetime
