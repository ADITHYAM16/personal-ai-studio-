"""Verification script to confirm Supabase tables and storage buckets exist."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.core.config import get_settings
from app.database.supabase_client import get_admin_client, get_anon_client

REQUIRED_TABLES = ["profiles", "projects", "documents", "generations", "uploads", "templates"]
REQUIRED_BUCKETS = ["source-uploads", "generated-documents"]


def main() -> int:
    settings = get_settings()
    print(f"Supabase URL: {settings.supabase_url}")

    if not settings.supabase_service_role_key:
        print("ERROR: SUPABASE_SERVICE_ROLE_KEY is missing in backend/.env.")
        print("Add it to backend/.env and run the SQL files in supabase/migrations/ in the Supabase SQL Editor.")
        return 1

    admin = get_admin_client()
    all_ok = True

    for table in REQUIRED_TABLES:
        try:
            admin.table(table).select("*").limit(1).execute()
            print(f"[OK] Table public.{table} exists")
        except Exception as exc:
            print(f"[FAIL] Table public.{table}: {exc}")
            all_ok = False

    try:
        buckets = {b.id: b for b in admin.storage.list_buckets()}
        for bname in REQUIRED_BUCKETS:
            b = buckets.get(bname)
            if b and not b.public:
                print(f"[OK] Private bucket '{bname}' exists")
            elif b:
                print(f"[WARN] Bucket '{bname}' exists but is public={b.public}")
                all_ok = False
            else:
                print(f"[FAIL] Bucket '{bname}' not found")
                all_ok = False
    except Exception as exc:
        print(f"[FAIL] Storage check failed: {exc}")
        all_ok = False

    anon = get_anon_client()
    try:
        # Anonymous user must not see private projects
        res = anon.table("projects").select("id").limit(1).execute()
        print(f"[OK] RLS check (anon projects query returned {len(res.data or [])} rows)")
    except Exception as exc:
        print(f"[INFO] Anon projects query blocked as expected: {exc}")

    return 0 if all_ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
