"""Project CRUD and project documents routes."""
from fastapi import APIRouter, Depends, Query, status
from supabase import Client
from app.core.dependencies import get_current_user, get_user_db
from app.core.security import AuthenticatedUser
from app.schemas.projects import PaginatedProjectsResponse, ProjectCreate, ProjectUpdate
from app.services.document_service import DocumentService
from app.services.project_service import ProjectService

router = APIRouter(prefix="/api/projects", tags=["Projects"])


@router.get("", response_model=PaginatedProjectsResponse)
async def list_projects(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    return ProjectService(db).list_projects(user.id, page=page, page_size=page_size)


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_project(
    payload: ProjectCreate,
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    return ProjectService(db).create_project(user.id, payload)


@router.get("/{project_id}")
async def get_project(
    project_id: str,
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    return ProjectService(db).get_project(project_id, user.id)


@router.patch("/{project_id}")
async def update_project(
    project_id: str,
    payload: ProjectUpdate,
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    return ProjectService(db).update_project(project_id, user.id, payload)


@router.delete("/{project_id}")
async def delete_project(
    project_id: str,
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    return ProjectService(db).delete_project(project_id, user.id)


@router.get("/{project_id}/documents")
async def list_project_documents(
    project_id: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    ProjectService(db).get_project(project_id, user.id)
    return DocumentService(db).list_documents(user.id, page=page, page_size=page_size, project_id=project_id)
