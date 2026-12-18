"""Supabase client factories (anon, user-scoped, and service-role admin)."""
from functools import lru_cache
from supabase import Client, create_client
from supabase.client import ClientOptions
from app.core.config import get_settings
from app.core.exceptions import ExternalServiceError


@lru_cache
def get_anon_client() -> Client:
    settings = get_settings()
    if not settings.supabase_url or not settings.supabase_anon_key:
        raise ExternalServiceError("SUPABASE_URL and SUPABASE_ANON_KEY must be configured.", status_code=500)
    return create_client(settings.supabase_url, settings.supabase_anon_key)


@lru_cache
def get_admin_client() -> Client:
    settings = get_settings()
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise ExternalServiceError(
            "SUPABASE_SERVICE_ROLE_KEY is not configured on the backend.",
            status_code=503,
        )
    return create_client(settings.supabase_url, settings.supabase_service_role_key)


def get_user_scoped_client(access_token: str) -> Client:
    """Creates a PostgREST/Storage client authenticated with the user's JWT so RLS applies."""
    settings = get_settings()
    if not settings.supabase_url or not settings.supabase_anon_key:
        raise ExternalServiceError("Supabase is not configured.", status_code=500)
    options = ClientOptions(headers={"Authorization": f"Bearer {access_token}"})
    return create_client(settings.supabase_url, settings.supabase_anon_key, options=options)
