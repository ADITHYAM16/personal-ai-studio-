"""Pydantic schemas for file uploads."""
from datetime import datetime
from pydantic import BaseModel


class UploadResponse(BaseModel):
    id: str
    user_id: str
    project_id: str | None = None
    original_filename: str
    storage_path: str
    file_type: str | None = None
    file_size: int | None = None
    extracted_text: str | None = None
    created_at: datetime | None = None
