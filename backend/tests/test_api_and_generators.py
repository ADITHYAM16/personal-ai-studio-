"""Automated tests for FastAPI routes, auth enforcement, document engines, and file processing."""
from io import BytesIO
from fastapi.testclient import TestClient
from docx import Document
from pptx import Presentation
import pytest

from app.ai_engine.content_validator import (
    parse_json_payload,
    validate_document_structure,
    validate_slides_structure,
)
from app.ai_engine.document_planner import structured_to_html
from app.core.dependencies import get_current_user, get_user_db
from app.core.exceptions import BadRequestError
from app.core.security import AuthenticatedUser
from app.document_engine.pdf_generator import generate_pdf_bytes
from app.document_engine.ppt_generator import generate_pptx_bytes
from app.document_engine.word_generator import generate_docx_bytes
from app.file_processing.extractor import chunk_text, extract_text, sanitize_filename, validate_upload
from app.main import app

client = TestClient(app)


def test_health_endpoint():
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert "supabase_configured" in body


@pytest.mark.parametrize(
    "method,path",
    [
        ("GET", "/api/auth/me"),
        ("GET", "/api/projects"),
        ("POST", "/api/projects"),
        ("GET", "/api/documents"),
        ("GET", "/api/generations"),
        ("GET", "/api/uploads"),
        ("GET", "/api/templates"),
        ("POST", "/api/ai/generate"),
    ],
)
def test_protected_endpoints_require_auth(method, path):
    res = client.request(method, path)
    assert res.status_code == 401


def test_word_generator_produces_valid_docx():
    html = "<h1>Quarterly Review</h1><h2>Summary</h2><p>Revenue grew 18%.</p><ul><li>Item A</li></ul><table><tr><th>Q</th><th>Rev</th></tr><tr><td>Q1</td><td>100</td></tr></table>"
    data = generate_docx_bytes("Quarterly Review", html=html, options={"titlePage": True, "font": "Calibri"})
    doc = Document(BytesIO(data))
    texts = [p.text for p in doc.paragraphs if p.text.strip()]
    assert any("Quarterly Review" in t for t in texts)
    assert len(doc.tables) == 1


def test_pdf_generator_produces_valid_pdf():
    html = "<h1>Project Brief</h1><p>Executive summary paragraph.</p><ul><li>Goal 1</li></ul>"
    data = generate_pdf_bytes("Project Brief", html=html, options={"size": "A4", "orientation": "Portrait", "pageNumbers": True})
    assert data.startswith(b"%PDF")
    assert len(data) > 1000


def test_ppt_generator_produces_valid_pptx():
    slides = [
        {"title": "Launch Deck", "layout": "title", "bullets": ["2026 Roadmap"]},
        {"title": "Comparison", "layout": "two_column", "bullets": ["Left 1"], "right_bullets": ["Right 1"], "notes": "Speaker note"},
        {"title": "Metrics", "layout": "table", "table": [["Metric", "Value"], ["Users", "10k"]]},
    ]
    data = generate_pptx_bytes("Launch Deck", slides=slides, theme="Slate Indigo")
    prs = Presentation(BytesIO(data))
    assert len(prs.slides) == 3


def test_file_extractor_docx_and_txt_and_security():
    # Sanitization blocks path traversal
    assert sanitize_filename("../../etc/passwd") == "passwd"
    assert validate_upload("notes.txt", 120, 1024 * 1024) == "txt"
    with pytest.raises(BadRequestError):
        validate_upload("malware.exe", 100, 1024 * 1024)

    # TXT extraction
    assert extract_text(b"Hello Personal AI Studio", "txt") == "Hello Personal AI Studio"

    # DOCX extraction
    docx_bytes = generate_docx_bytes("Sample", html="<h1>Heading</h1><p>Body text</p>")
    extracted = extract_text(docx_bytes, "docx")
    assert "Heading" in extracted
    assert "Body text" in extracted

    # Chunking
    chunks = chunk_text("A" * 5000, chunk_size=2000, overlap=200)
    assert len(chunks) >= 3


def test_ai_validators_and_html_conversion():
    raw = '```json\n{"title": "Plan", "sections": [{"heading": "Intro", "paragraphs": ["Text"], "bullets": ["B1"]}]}\n```'
    parsed = parse_json_payload(raw)
    doc = validate_document_structure(parsed)
    html = structured_to_html(doc)
    assert "<h1>Plan</h1>" in html
    assert "<h2>Intro</h2>" in html

    slides_doc = validate_slides_structure({"title": "Deck", "slides": [{"title": "S1", "bullets": ["A"]}]})
    assert len(slides_doc["slides"]) == 1


def test_authenticated_document_export_routes():
    fake_user = AuthenticatedUser(id="00000000-0000-0000-0000-000000000001", email="test@example.com", access_token="tok")
    app.dependency_overrides[get_current_user] = lambda: fake_user
    app.dependency_overrides[get_user_db] = lambda: None
    try:
        res_word = client.post("/api/documents/word", json={"title": "Test Doc", "html": "<h1>Hi</h1>", "save_to_storage": False})
        assert res_word.status_code == 200
        assert "application/vnd.openxmlformats-officedocument.wordprocessingml.document" in res_word.headers["content-type"]

        res_pdf = client.post("/api/documents/pdf", json={"title": "Test PDF", "html": "<h1>Hi</h1>", "save_to_storage": False})
        assert res_pdf.status_code == 200
        assert res_pdf.content.startswith(b"%PDF")

        res_ppt = client.post("/api/presentations/ppt", json={"title": "Test PPT", "slides": [{"title": "S1", "bullets": ["A"]}], "save_to_storage": False})
        assert res_ppt.status_code == 200
        assert "presentationml.presentation" in res_ppt.headers["content-type"]
    finally:
        app.dependency_overrides.clear()
