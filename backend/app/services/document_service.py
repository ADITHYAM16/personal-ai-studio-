"""Document generation, metadata persistence, and retrieval service."""
from typing import Any
from supabase import Client
from app.core.config import get_settings
from app.database.repository import SupabaseRepository
from app.file_processing.extractor import sanitize_filename
from app.services.storage_service import StorageService

MIME_TYPES = {
    "docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "pdf": "application/pdf",
    "pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
}


class DocumentService:
    def __init__(self, db: Client):
        self.db = db
        self.repo = SupabaseRepository(db, "documents")
        self.storage = StorageService(db)
        self.settings = get_settings()

    def list_documents(
        self,
        user_id: str,
        page: int = 1,
        page_size: int = 20,
        project_id: str | None = None,
    ) -> dict[str, Any]:
        filters = {"project_id": project_id} if project_id else None
        return self.repo.list_by_user(
            user_id=user_id,
            page=page,
            page_size=page_size,
            order_by="created_at",
            filters=filters,
        )

    def get_document(self, document_id: str, user_id: str, include_signed_url: bool = True) -> dict[str, Any]:
        doc = self.repo.get_by_id(document_id, user_id)
        if include_signed_url and doc.get("file_path"):
            try:
                doc["download_url"] = self.storage.create_signed_url(
                    self.settings.generated_documents_bucket,
                    doc["file_path"],
                )
            except Exception:
                doc["download_url"] = None
        return doc

    def save_generated_document(
        self,
        user_id: str,
        title: str,
        doc_type: str,
        file_bytes: bytes,
        project_id: str | None = None,
    ) -> dict[str, Any]:
        safe_title = sanitize_filename(title)
        filename = f"{safe_title}.{doc_type}"
        mime = MIME_TYPES[doc_type]
        storage_path = self.storage.build_path(user_id, project_id, filename)
        self.storage.upload_bytes(
            self.settings.generated_documents_bucket,
            storage_path,
            file_bytes,
            mime,
        )
        record = self.repo.create(
            {
                "user_id": user_id,
                "project_id": project_id,
                "title": title,
                "document_type": doc_type,
                "file_path": storage_path,
                "file_size": len(file_bytes),
                "mime_type": mime,
                "status": "completed",
            }
        )
        return record

    def download_document_bytes(self, document_id: str, user_id: str) -> tuple[dict[str, Any], bytes]:
        doc = self.repo.get_by_id(document_id, user_id)
        data = self.storage.download_bytes(self.settings.generated_documents_bucket, doc["file_path"])
        return doc, data

    def delete_document(self, document_id: str, user_id: str) -> dict[str, Any]:
        doc = self.repo.delete(document_id, user_id)
        if doc.get("file_path"):
            self.storage.delete_object(self.settings.generated_documents_bucket, doc["file_path"])
        return doc
