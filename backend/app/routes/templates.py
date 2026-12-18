"""Template management routes (system + user-owned templates)."""
from fastapi import APIRouter, Depends, status
from supabase import Client
from app.core.dependencies import get_current_user, get_user_db
from app.core.security import AuthenticatedUser
from app.schemas.templates import TemplateCreate

router = APIRouter(prefix="/api/templates", tags=["Templates"])


@router.get("")
async def list_templates(
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    res = (
        db.table("templates")
        .select("*")
        .or_(f"is_default.eq.true,user_id.eq.{user.id}")
        .order("is_default", desc=True)
        .order("created_at", desc=True)
        .execute()
    )
    return {"items": res.data or []}


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_template(
    payload: TemplateCreate,
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    res = (
        db.table("templates")
        .insert({"user_id": user.id, "is_default": False, **payload.model_dump()})
        .execute()
    )
    return (res.data or [{}])[0]
