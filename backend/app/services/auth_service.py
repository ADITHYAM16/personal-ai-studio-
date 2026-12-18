"""Authentication and profile management service."""
from typing import Any
from supabase import Client
from app.core.security import AuthenticatedUser
from app.schemas.auth import ProfileUpdate


class AuthService:
    def __init__(self, db: Client):
        self.db = db

    def get_profile(self, user: AuthenticatedUser) -> dict[str, Any]:
        res = (
            self.db.table("profiles")
            .select("*")
            .eq("id", user.id)
            .limit(1)
            .execute()
        )
        rows = res.data or []
        if rows:
            profile = rows[0]
            profile["email"] = user.email
            return profile
        return {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "avatar_url": None,
        }

    def update_profile(self, user: AuthenticatedUser, payload: ProfileUpdate) -> dict[str, Any]:
        updates = payload.model_dump(exclude_none=True)
        if not updates:
            return self.get_profile(user)
        res = (
            self.db.table("profiles")
            .upsert({"id": user.id, **updates})
            .execute()
        )
        rows = res.data or []
        profile = rows[0] if rows else {"id": user.id, **updates}
        profile["email"] = user.email
        return profile
