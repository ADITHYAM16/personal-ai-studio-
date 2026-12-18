"""Authentication, silent personal workspace session, and profile routes."""
import hashlib
import hmac
from fastapi import APIRouter, Depends
from supabase import Client
from app.core.config import get_settings
from app.core.dependencies import get_current_user, get_user_db
from app.core.exceptions import ExternalServiceError
from app.core.security import AuthenticatedUser
from app.database.supabase_client import get_admin_client, get_anon_client
from app.schemas.auth import ProfileResponse, ProfileUpdate
from app.services.auth_service import AuthService

router = APIRouter(prefix="/api/auth", tags=["Auth"])

WORKSPACE_EMAIL = "workspace@personal-ai-studio.local"


def _workspace_password() -> str:
    secret = get_settings().supabase_service_role_key
    if not secret:
        raise ExternalServiceError("SUPABASE_SERVICE_ROLE_KEY is required for workspace session.", status_code=503)
    digest = hmac.new(secret.encode("utf-8"), WORKSPACE_EMAIL.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"Pas!{digest[:32]}"


@router.post("/session")
async def get_workspace_session():
    """Returns a real Supabase Auth session for the single-user personal workspace."""
    anon = get_anon_client()
    password = _workspace_password()
    try:
        res = anon.auth.sign_in_with_password({"email": WORKSPACE_EMAIL, "password": password})
        if res.session:
            return {
                "access_token": res.session.access_token,
                "refresh_token": res.session.refresh_token,
                "user": {"id": str(res.user.id), "email": res.user.email},
            }
    except Exception:
        pass

    admin = get_admin_client()
    try:
        admin.auth.admin.create_user(
            {
                "email": WORKSPACE_EMAIL,
                "password": password,
                "email_confirm": True,
                "user_metadata": {"full_name": "Personal Studio"},
            }
        )
    except Exception:
        pass

    res = anon.auth.sign_in_with_password({"email": WORKSPACE_EMAIL, "password": password})
    if not res.session:
        raise ExternalServiceError("Could not establish Supabase workspace session.")
    return {
        "access_token": res.session.access_token,
        "refresh_token": res.session.refresh_token,
        "user": {"id": str(res.user.id), "email": res.user.email},
    }


@router.get("/me", response_model=ProfileResponse)
async def get_me(
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    return AuthService(db).get_profile(user)


@router.patch("/me", response_model=ProfileResponse)
async def update_me(
    payload: ProfileUpdate,
    user: AuthenticatedUser = Depends(get_current_user),
    db: Client = Depends(get_user_db),
):
    return AuthService(db).update_profile(user, payload)
