"""Supabase JWT verification and authenticated user model."""
from pydantic import BaseModel
from app.core.exceptions import UnauthorizedError
from app.database.supabase_client import get_anon_client


class AuthenticatedUser(BaseModel):
    id: str
    email: str | None = None
    full_name: str | None = None
    access_token: str


def verify_supabase_token(token: str) -> AuthenticatedUser:
    """Verifies a Supabase access token against Supabase Auth and extracts user identity."""
    if not token or not token.strip():
        raise UnauthorizedError("Missing bearer token.")

    try:
        client = get_anon_client()
        response = client.auth.get_user(token)
    except Exception as exc:
        raise UnauthorizedError(f"Invalid or expired session token: {exc}") from exc

    user = getattr(response, "user", None)
    if user is None:
        raise UnauthorizedError("Invalid or expired session token.")

    metadata = getattr(user, "user_metadata", None) or {}
    return AuthenticatedUser(
        id=str(user.id),
        email=getattr(user, "email", None),
        full_name=metadata.get("full_name") or metadata.get("name"),
        access_token=token,
    )
