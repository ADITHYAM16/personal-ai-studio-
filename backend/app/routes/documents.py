"""Document generation (Word, PDF), listing, and secure download routes."""
from fastapi import APIRouter, Depends, Query, Response
from supabase import Client
from app.core.dependencies import get_current_user, get_user_db
from app.core.security import AuthenticatedUser
from app.document_engine.pdf_generator import generate_pdf_bytes
from app.document_engine.word_generator import generate_docx_bytes
from app.file_processing.extractor import sanitize_filename
from app.schemas.documents import PaginatedDocumentsResponse, PdfDocumentRequest, WordDocumentRequest
from app.services.document_service import MIME_TYPES, DocumentService

router = APIRouter(tags=["Documents"])


@router.post("/api/documents/word")
async def create_word_document(
    payload: WordDocumentRequest,
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    file_bytes = generate_docx_bytes(
        title=payload.title,
        html=payload.html,
        structured=payload.content,
        options=payload.options,
    )
    doc_id = ""
    if payload.save_to_storage:
        record = DocumentService(db).save_generated_document(
            user_id=user.id,
            title=payload.title,
            doc_type="docx",
            file_bytes=file_bytes,
            project_id=payload.project_id,
        )
        doc_id = record["id"]

    filename = f"{sanitize_filename(payload.title)}.docx"
    headers = {"Content-Disposition": f'attachment; filename="{filename}"'}
    if doc_id:
        headers["X-Document-Id"] = doc_id
    return Response(content=file_bytes, media_type=MIME_TYPES["docx"], headers=headers)


@router.post("/api/documents/pdf")
async def create_pdf_document(
    payload: PdfDocumentRequest,
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    file_bytes = generate_pdf_bytes(
        title=payload.title,
        html=payload.html,
        structured=payload.content,
        options=payload.options,
    )
    doc_id = ""
    if payload.save_to_storage:
        record = DocumentService(db).save_generated_document(
            user_id=user.id,
            title=payload.title,
            doc_type="pdf",
            file_bytes=file_bytes,
            project_id=payload.project_id,
        )
        doc_id = record["id"]

    filename = f"{sanitize_filename(payload.title)}.pdf"
    headers = {"Content-Disposition": f'attachment; filename="{filename}"'}
    if doc_id:
        headers["X-Document-Id"] = doc_id
    return Response(content=file_bytes, media_type=MIME_TYPES["pdf"], headers=headers)


@router.get("/api/documents", response_model=PaginatedDocumentsResponse)
async def list_documents(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    project_id: str | None = None,
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    return DocumentService(db).list_documents(user.id, page=page, page_size=page_size, project_id=project_id)


@router.get("/api/documents/{document_id}")
async def get_document(
    document_id: str,
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    return DocumentService(db).get_document(document_id, user.id, include_signed_url=True)


@router.delete("/api/documents/{document_id}")
async def delete_document(
    document_id: str,
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    return DocumentService(db).delete_document(document_id, user.id)


@router.get("/api/download/{document_id}")
async def download_document(
    document_id: str,
    mode: str = Query("file", pattern="^(file|url)$"),
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    svc = DocumentService(db)
    if mode == "url":
        doc = svc.get_document(document_id, user.id, include_signed_url=True)
        return {"id": doc["id"], "download_url": doc.get("download_url")}

    doc, data = svc.download_document_bytes(document_id, user.id)
    ext = doc.get("document_type", "bin")
    filename = f"{sanitize_filename(doc.get('title', 'document'))}.{ext}"
    return Response(
        content=data,
        media_type=doc.get("mime_type") or "application/octet-stream",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
