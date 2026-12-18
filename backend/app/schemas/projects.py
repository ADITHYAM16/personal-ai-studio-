"""Pydantic schemas for projects."""
from datetime import datetime
from typing import Any
from pydantic import BaseModel, Field


class ProjectCreate(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=2000)
    project_type: str = Field(default="general", max_length=50)


class ProjectUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=2000)
    project_type: str | None = Field(default=None, max_length=50)


class ProjectResponse(BaseModel):
    id: str
    user_id: str
    name: str
    description: str | None = None
    project_type: str
    created_at: datetime
    updated_at: datetime


class PaginatedProjectsResponse(BaseModel):
    items: list[dict[str, Any]]
    total: int
    page: int
    page_size: int
