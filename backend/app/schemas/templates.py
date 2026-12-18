"""Pydantic schemas for templates."""
from typing import Any, Literal
from pydantic import BaseModel, Field


class TemplateCreate(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=1000)
    template_type: Literal["docx", "pdf", "pptx"]
    configuration: dict[str, Any] = Field(default_factory=dict)
