"""Pydantic schemas for AI generation, summarization, and analysis."""
from typing import Any
from pydantic import BaseModel, Field


class AIGenerateRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=15000)
    project_id: str | None = None
    generation_type: str = Field(default="article", max_length=80)
    tone: str = Field(default="Professional", max_length=50)
    length: str = Field(default="Medium", max_length=50)
    language: str = Field(default="English", max_length=50)
    slide_count: int = Field(default=8, ge=3, le=20)
    audience: str | None = Field(default=None, max_length=100)
    existing_content: str | None = Field(default=None, max_length=50000)
    output_format: str = Field(default="document", max_length=30)  # document | slides | outline


class AISummarizeRequest(BaseModel):
    text: str | None = Field(default=None, max_length=150000)
    upload_id: str | None = None
    project_id: str | None = None
    max_bullets: int = Field(default=6, ge=2, le=15)
    language: str = Field(default="English", max_length=50)


class AIAnalyzeRequest(BaseModel):
    question: str = Field(min_length=1, max_length=4000)
    text: str | None = Field(default=None, max_length=150000)
    upload_id: str | None = None
    project_id: str | None = None
    action: str = Field(default="qa", max_length=40)  # qa | report | presentation


class AIGenerateResponse(BaseModel):
    generation_id: str | None = None
    title: str
    html: str = ""
    structured: dict[str, Any]
    slides: list[dict[str, Any]] = Field(default_factory=list)
    provider: str
    model: str
