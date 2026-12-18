"""PowerPoint (.pptx) presentation generation routes."""
from fastapi import APIRouter, Depends, Response
from supabase import Client
from app.core.dependencies import get_current_user, get_user_db
from app.core.security import AuthenticatedUser
from app.document_engine.ppt_generator import generate_pptx_bytes
from app.file_processing.extractor import sanitize_filename
from app.schemas.documents import PptDocumentRequest
from app.services.document_service import MIME_TYPES, DocumentService

router = APIRouter(prefix="/api/presentations", tags=["Presentations"])


@router.post("/ppt")
async def create_presentation(
    payload: PptDocumentRequest,
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    slides_data = [s.model_dump() for s in payload.slides] if payload.slides else None
    file_bytes = generate_pptx_bytes(
        title=payload.title,
        slides=slides_data,
        html=payload.html,
        theme=payload.theme,
    )
    doc_id = ""
    if payload.save_to_storage:
        record = DocumentService(db).save_generated_document(
            user_id=user.id,
            title=payload.title,
            doc_type="pptx",
            file_bytes=file_bytes,
            project_id=payload.project_id,
        )
        doc_id = record["id"]

    filename = f"{sanitize_filename(payload.title)}.pptx"
    headers = {"Content-Disposition": f'attachment; filename="{filename}"'}
    if doc_id:
        headers["X-Document-Id"] = doc_id
    return Response(content=file_bytes, media_type=MIME_TYPES["pptx"], headers=headers)
