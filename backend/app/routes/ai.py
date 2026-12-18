"""AI content generation, summarization, and document analysis routes."""
from fastapi import APIRouter, Depends
from supabase import Client
from app.ai_engine.content_generator import ContentGenerator
from app.core.dependencies import get_current_user, get_user_db
from app.core.exceptions import BadRequestError
from app.core.security import AuthenticatedUser
from app.schemas.ai import AIAnalyzeRequest, AIGenerateRequest, AIGenerateResponse, AISummarizeRequest
from app.services.generation_service import GenerationService
from app.services.upload_service import UploadService

router = APIRouter(prefix="/api/ai", tags=["AI"])


@router.post("/generate", response_model=AIGenerateResponse)
async def generate_content(
    payload: AIGenerateRequest,
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    gen_svc = GenerationService(db)
    generator = ContentGenerator()
    try:
        if payload.output_format == "slides":
            result = generator.generate_slides(
                topic=payload.prompt,
                instructions=payload.existing_content or "",
                slide_count=payload.slide_count,
                audience=payload.audience or "General",
                tone=payload.tone,
                language=payload.language,
            )
        else:
            result = generator.generate_document(
                prompt=payload.prompt,
                generation_type=payload.generation_type,
                tone=payload.tone,
                length=payload.length,
                language=payload.language,
                existing_content=payload.existing_content,
            )
        saved = gen_svc.record_generation(
            user_id=user.id,
            prompt=payload.prompt,
            generation_type=payload.generation_type,
            ai_provider=result["provider"],
            model_name=result["model"],
            status="completed",
            content=result["structured"],
            project_id=payload.project_id,
        )
        return AIGenerateResponse(generation_id=saved["id"], **result)
    except Exception as exc:
        try:
            gen_svc.record_generation(
                user_id=user.id,
                prompt=payload.prompt,
                generation_type=payload.generation_type,
                ai_provider=generator.client.provider_name,
                model_name=generator.client.model_name,
                status="failed",
                project_id=payload.project_id,
                error_message=str(exc),
            )
        except Exception:
            pass
        raise


@router.post("/summarize")
async def summarize_content(
    payload: AISummarizeRequest,
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    text = payload.text or ""
    if payload.upload_id:
        upload = UploadService(db).get_upload(payload.upload_id, user.id)
        text = upload.get("extracted_text") or text
    if not text.strip():
        raise BadRequestError("Provide 'text' or a valid 'upload_id' with extracted text.")

    generator = ContentGenerator()
    result = generator.summarize(text=text, max_bullets=payload.max_bullets, language=payload.language)
    GenerationService(db).record_generation(
        user_id=user.id,
        prompt="Summarize document",
        generation_type="summary",
        ai_provider=result["provider"],
        model_name=result["model"],
        status="completed",
        content=result,
        project_id=payload.project_id,
    )
    return result


@router.post("/analyze")
async def analyze_content(
    payload: AIAnalyzeRequest,
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    text = payload.text or ""
    if payload.upload_id:
        upload = UploadService(db).get_upload(payload.upload_id, user.id)
        text = upload.get("extracted_text") or text
    if not text.strip():
        raise BadRequestError("Provide 'text' or a valid 'upload_id' with extracted text.")

    generator = ContentGenerator()
    result = generator.analyze(text=text, question=payload.question, action=payload.action)
    GenerationService(db).record_generation(
        user_id=user.id,
        prompt=payload.question,
        generation_type=f"analyze:{payload.action}",
        ai_provider=result["provider"],
        model_name=result["model"],
        status="completed",
        content=result,
        project_id=payload.project_id,
    )
    return result
