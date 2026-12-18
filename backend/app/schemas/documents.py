"""Pydantic schemas for document generation and metadata."""
from datetime import datetime
from typing import Any, Literal
from pydantic import BaseModel, Field


class WordDocumentRequest(BaseModel):
    title: str = Field(default="Untitled document", min_length=1, max_length=250)
    project_id: str | None = None
    html: str = ""
    content: dict[str, Any] | None = None
    options: dict[str, Any] = Field(default_factory=dict)
    save_to_storage: bool = True


class PdfDocumentRequest(BaseModel):
    title: str = Field(default="Untitled PDF", min_length=1, max_length=250)
    project_id: str | None = None
    html: str = ""
    content: dict[str, Any] | None = None
    options: dict[str, Any] = Field(default_factory=dict)
    save_to_storage: bool = True


class SlideItem(BaseModel):
    id: str | None = None
    title: str
    layout: Literal["title", "content", "two_column", "table", "conclusion"] | None = None
    bullets: list[str] = Field(default_factory=list)
    right_bullets: list[str] = Field(default_factory=list)
    notes: str | None = None
    table: list[list[str]] | None = None


class PptDocumentRequest(BaseModel):
    title: str = Field(default="Untitled presentation", min_length=1, max_length=250)
    project_id: str | None = None
    theme: str = "Slate Indigo"
    instructions: str | None = None
    html: str | None = None
    slides: list[SlideItem] = Field(default_factory=list)
    save_to_storage: bool = True


class DocumentResponse(BaseModel):
    id: str
    user_id: str
    project_id: str | None = None
    title: str
    document_type: Literal["docx", "pdf", "pptx"]
    file_path: str | None = None
    file_size: int | None = None
    mime_type: str | None = None
    status: str
    download_url: str | None = None
    created_at: datetime
    updated_at: datetime


class PaginatedDocumentsResponse(BaseModel):
    items: list[dict[str, Any]]
    total: int
    page: int
    page_size: int
