"""Upload processing, text extraction, and Supabase Storage persistence service."""
from typing import Any
from fastapi import UploadFile
from supabase import Client
from app.core.config import get_settings
from app.database.repository import SupabaseRepository
from app.file_processing.extractor import extract_text, sanitize_filename, validate_upload
from app.services.storage_service import StorageService


class UploadService:
    def __init__(self, db: Client):
        self.db = db
        self.repo = SupabaseRepository(db, "uploads")
        self.storage = StorageService(db)
        self.settings = get_settings()

    async def process_upload(
        self,
        user_id: str,
        file: UploadFile,
        project_id: str | None = None,
    ) -> dict[str, Any]:
        raw = await file.read()
        safe_name = sanitize_filename(file.filename or "upload.txt")
        ext = validate_upload(safe_name, len(raw), self.settings.max_upload_bytes)
        extracted = extract_text(raw, ext)
        storage_path = self.storage.build_path(user_id, project_id, safe_name)
        content_type = file.content_type or "application/octet-stream"
        self.storage.upload_bytes(self.settings.source_uploads_bucket, storage_path, raw, content_type)
        return self.repo.create(
            {
                "user_id": user_id,
                "project_id": project_id,
                "original_filename": safe_name,
                "storage_path": storage_path,
                "file_type": ext,
                "file_size": len(raw),
                "extracted_text": extracted,
            }
        )

    def list_uploads(self, user_id: str, page: int = 1, page_size: int = 20) -> dict[str, Any]:
        return self.repo.list_by_user(user_id=user_id, page=page, page_size=page_size, order_by="created_at")

    def get_upload(self, upload_id: str, user_id: str) -> dict[str, Any]:
        return self.repo.get_by_id(upload_id, user_id)

    def delete_upload(self, upload_id: str, user_id: str) -> dict[str, Any]:
        upload = self.repo.delete(upload_id, user_id)
        if upload.get("storage_path"):
            self.storage.delete_object(self.settings.source_uploads_bucket, upload["storage_path"])
        return upload
