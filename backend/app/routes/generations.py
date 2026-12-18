"""AI generation history routes."""
from fastapi import APIRouter, Depends, Query
from supabase import Client
from app.core.dependencies import get_current_user, get_user_db
from app.core.security import AuthenticatedUser
from app.services.generation_service import GenerationService

router = APIRouter(prefix="/api/generations", tags=["Generations"])


@router.get("")
async def list_generations(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    return GenerationService(db).list_generations(user.id, page=page, page_size=page_size)
