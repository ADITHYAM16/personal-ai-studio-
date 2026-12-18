"""Reusable Supabase repository with ownership enforcement and pagination."""
from typing import Any
from supabase import Client
from app.core.exceptions import NotFoundError


class SupabaseRepository:
    def __init__(self, client: Client, table_name: str):
        self.client = client
        self.table_name = table_name

    def list_by_user(
        self,
        user_id: str,
        page: int = 1,
        page_size: int = 20,
        order_by: str = "created_at",
        desc: bool = True,
        filters: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        start = (page - 1) * page_size
        end = start + page_size - 1
        query = (
            self.client.table(self.table_name)
            .select("*", count="exact")
            .eq("user_id", user_id)
        )
        if filters:
            for key, value in filters.items():
                if value is not None:
                    query = query.eq(key, value)
        res = query.order(order_by, desc=desc).range(start, end).execute()
        return {
            "items": res.data or [],
            "total": res.count if res.count is not None else len(res.data or []),
            "page": page,
            "page_size": page_size,
        }

    def get_by_id(self, record_id: str, user_id: str) -> dict[str, Any]:
        res = (
            self.client.table(self.table_name)
            .select("*")
            .eq("id", record_id)
            .eq("user_id", user_id)
            .limit(1)
            .execute()
        )
        rows = res.data or []
        if not rows:
            raise NotFoundError(f"{self.table_name.rstrip('s').capitalize()} not found.")
        return rows[0]

    def create(self, payload: dict[str, Any]) -> dict[str, Any]:
        res = self.client.table(self.table_name).insert(payload).execute()
        rows = res.data or []
        if not rows:
            raise RuntimeError(f"Failed to insert into {self.table_name}.")
        return rows[0]

    def update(self, record_id: str, user_id: str, payload: dict[str, Any]) -> dict[str, Any]:
        self.get_by_id(record_id, user_id)
        res = (
            self.client.table(self.table_name)
            .update(payload)
            .eq("id", record_id)
            .eq("user_id", user_id)
            .execute()
        )
        rows = res.data or []
        if not rows:
            raise NotFoundError(f"{self.table_name.rstrip('s').capitalize()} not found.")
        return rows[0]

    def delete(self, record_id: str, user_id: str) -> dict[str, Any]:
        existing = self.get_by_id(record_id, user_id)
        (
            self.client.table(self.table_name)
            .delete()
            .eq("id", record_id)
            .eq("user_id", user_id)
            .execute()
        )
        return existing
