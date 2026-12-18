"""Personal AI Studio FastAPI application entrypoint."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import get_settings
from app.core.exceptions import register_exception_handlers
from app.routes import ai, auth, documents, generations, presentations, projects, templates, uploads

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="Backend API for Personal AI Studio powered by Supabase and Google Gemini.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition", "X-Document-Id"],
)

register_exception_handlers(app)

app.include_router(auth.router)
app.include_router(projects.router)
app.include_router(ai.router)
app.include_router(documents.router)
app.include_router(presentations.router)
app.include_router(uploads.router)
app.include_router(templates.router)
app.include_router(generations.router)


@app.get("/api/health", tags=["Health"])
async def health_check():
    return {
        "status": "ok",
        "supabase_configured": bool(settings.supabase_url and settings.supabase_anon_key),
        "service_role_configured": bool(settings.supabase_service_role_key),
        "gemini_configured": bool(settings.gemini_api_key),
        "ai_provider": settings.ai_provider,
    }
