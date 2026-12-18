"""Private Supabase Storage service with signed download URLs."""
from uuid import uuid4
from supabase import Client
from app.core.exceptions import ExternalServiceError
from app.file_processing.extractor import sanitize_filename


class StorageService:
    def __init__(self, db: Client):
        self.db = db

    @staticmethod
    def build_path(user_id: str, project_id: str | None, filename: str) -> str:
        safe_name = sanitize_filename(filename)
        folder = project_id or "general"
        return f"{user_id}/{folder}/{uuid4().hex}_{safe_name}"

    def upload_bytes(self, bucket: str, path: str, data: bytes, content_type: str) -> str:
        try:
            self.db.storage.from_(bucket).upload(
                path=path,
                file=data,
                file_options={"content-type": content_type, "upsert": "false"},
            )
            return path
        except Exception as exc:
            raise ExternalServiceError(f"Storage upload failed: {exc}") from exc

    def download_bytes(self, bucket: str, path: str) -> bytes:
        try:
            return self.db.storage.from_(bucket).download(path)
        except Exception as exc:
            raise ExternalServiceError(f"Storage download failed: {exc}") from exc

    def create_signed_url(self, bucket: str, path: str, expires_in: int = 3600) -> str:
        try:
            res = self.db.storage.from_(bucket).create_signed_url(path, expires_in)
            if isinstance(res, dict):
                return res.get("signedURL") or res.get("signedUrl") or ""
            return getattr(res, "signed_url", "") or ""
        except Exception as exc:
            raise ExternalServiceError(f"Could not create signed download URL: {exc}") from exc

    def delete_object(self, bucket: str, path: str) -> None:
        try:
            self.db.storage.from_(bucket).remove([path])
        except Exception as exc:
            raise ExternalServiceError(f"Storage deletion failed: {exc}") from exc
