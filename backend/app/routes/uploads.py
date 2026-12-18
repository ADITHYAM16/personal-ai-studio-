"""File upload and text extraction routes."""
from fastapi import APIRouter, Depends, File, Form, Query, UploadFile, status
from supabase import Client
from app.core.dependencies import get_current_user, get_user_db
from app.core.security import AuthenticatedUser
from app.services.upload_service import UploadService

router = APIRouter(prefix="/api/uploads", tags=["Uploads"])


@router.post("", status_code=status.HTTP_201_CREATED)
async def upload_files(
    files: list[UploadFile] = File(...),
    project_id: str | None = Form(default=None),
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    svc = UploadService(db)
    results = []
    for file in files:
        results.append(await svc.process_upload(user.id, file, project_id=project_id))
    return {"items": results}


@router.get("")
async def list_uploads(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    return UploadService(db).list_uploads(user.id, page=page, page_size=page_size)


@router.delete("/{upload_id}")
async def delete_upload(
    upload_id: str,
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    return UploadService(db).delete_upload(upload_id, user.id)
