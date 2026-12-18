"""FastAPI dependency injection helpers."""
from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from supabase import Client
from app.core.exceptions import UnauthorizedError
from app.core.security import AuthenticatedUser, verify_supabase_token
from app.database.supabase_client import get_admin_client, get_user_scoped_client

bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> AuthenticatedUser:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise UnauthorizedError("Authorization header with Bearer token is required.")
    return verify_supabase_token(credentials.credentials)


def get_user_db(user: AuthenticatedUser = Depends(get_current_user)) -> Client:
    return get_user_scoped_client(user.access_token)


def get_admin_db() -> Client:
    return get_admin_client()
