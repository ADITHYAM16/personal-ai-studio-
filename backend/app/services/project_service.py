"""Project CRUD service."""
from typing import Any
from supabase import Client
from app.database.repository import SupabaseRepository
from app.schemas.projects import ProjectCreate, ProjectUpdate


class ProjectService:
    def __init__(self, db: Client):
        self.repo = SupabaseRepository(db, "projects")

    def list_projects(self, user_id: str, page: int = 1, page_size: int = 20) -> dict[str, Any]:
        return self.repo.list_by_user(user_id=user_id, page=page, page_size=page_size, order_by="updated_at")

    def get_project(self, project_id: str, user_id: str) -> dict[str, Any]:
        return self.repo.get_by_id(project_id, user_id)

    def create_project(self, user_id: str, payload: ProjectCreate) -> dict[str, Any]:
        return self.repo.create({"user_id": user_id, **payload.model_dump()})

    def update_project(self, project_id: str, user_id: str, payload: ProjectUpdate) -> dict[str, Any]:
        updates = payload.model_dump(exclude_none=True)
        if not updates:
            return self.get_project(project_id, user_id)
        return self.repo.update(project_id, user_id, updates)

    def delete_project(self, project_id: str, user_id: str) -> dict[str, Any]:
        return self.repo.delete(project_id, user_id)
