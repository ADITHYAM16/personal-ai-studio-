# Personal AI Studio

Full-stack AI workspace for generating, editing, analyzing, and exporting Word (`.docx`), PDF (`.pdf`), and PowerPoint (`.pptx`) documents, powered by **React + Vite + Tailwind**, **FastAPI**, **Supabase (PostgreSQL, Auth, Private Storage)**, and **Google Gemini (`google-genai`)**.

## 1. Supabase Setup

1. Open your Supabase project's **SQL Editor** and run the migrations in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/migrations/003_storage_buckets.sql`
   - `supabase/migrations/004_seed_templates.sql`
2. Add your secrets to `backend/.env` (see `backend/.env.example`):
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `GEMINI_API_KEY`
3. Verify the database tables, RLS, and private buckets:
   ```bash
   cd backend
   .\venv\Scripts\python.exe scripts\verify_supabase.py
   ```

## 2. Run the Backend (FastAPI)

```bash
cd backend
.\venv\Scripts\activate        # Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Interactive Swagger docs: `http://localhost:8000/docs`

## 3. Run the Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev                     # http://localhost:5173
```
Build check: `npm run build`

## 4. Run Automated Tests

```bash
cd backend
.\venv\Scripts\pytest.exe -v
```

## 5. Architecture

- `supabase/migrations/`: Idempotent PostgreSQL schema, triggers, RLS policies, private storage buckets (`source-uploads`, `generated-documents`), and default templates.
- `backend/app/core/`: Config, Supabase JWT verification, dependency injection, exception handlers.
- `backend/app/database/`: Supabase client factories and ownership-enforced repository.
- `backend/app/ai_engine/`: `google-genai` client, replaceable provider factory, prompt builders, JSON validators, HTML planner.
- `backend/app/document_engine/`: `python-docx`, `reportlab`, and `python-pptx` generators.
- `backend/app/file_processing/`: PDF/DOCX/TXT extraction, sanitization, and chunking.
- `backend/app/routes/` & `backend/app/services/`: Modular REST APIs and business logic.
- `frontend/src/services/`: Axios client with automatic Supabase Bearer token attachment.
