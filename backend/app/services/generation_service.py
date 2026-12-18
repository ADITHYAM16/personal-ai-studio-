"""AI generation history persistence service."""
from typing import Any
from supabase import Client
from app.database.repository import SupabaseRepository


class GenerationService:
    def __init__(self, db: Client):
        self.repo = SupabaseRepository(db, "generations")

    def list_generations(self, user_id: str, page: int = 1, page_size: int = 20) -> dict[str, Any]:
        return self.repo.list_by_user(user_id=user_id, page=page, page_size=page_size, order_by="created_at")

    def record_generation(
        self,
        user_id: str,
        prompt: str,
        generation_type: str,
        ai_provider: str,
        model_name: str,
        status: str,
        content: dict[str, Any] | None = None,
        project_id: str | None = None,
        document_id: str | None = None,
        error_message: str | None = None,
    ) -> dict[str, Any]:
        return self.repo.create(
            {
                "user_id": user_id,
                "project_id": project_id,
                "document_id": document_id,
                "prompt": prompt,
                "content": content,
                "generation_type": generation_type,
                "ai_provider": ai_provider,
                "model_name": model_name,
                "status": status,
                "error_message": error_message,
            }
        )
