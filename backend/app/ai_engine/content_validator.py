"""Validation and normalization for structured AI JSON outputs."""
import json
from typing import Any
from app.core.exceptions import ExternalServiceError


def parse_json_payload(raw_text: str) -> dict[str, Any]:
    cleaned = raw_text.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.strip("`")
        if cleaned.lower().startswith("json"):
            cleaned = cleaned[4:].strip()
    try:
        data = json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise ExternalServiceError(f"AI returned invalid JSON: {exc}") from exc
    if not isinstance(data, dict):
        raise ExternalServiceError("AI response must be a JSON object.")
    return data


def validate_document_structure(data: dict[str, Any], fallback_title: str = "Untitled Document") -> dict[str, Any]:
    title = str(data.get("title") or fallback_title).strip()
    subtitle = str(data.get("subtitle") or "").strip()
    raw_sections = data.get("sections") or []
    sections: list[dict[str, Any]] = []

    if isinstance(raw_sections, list):
        for sec in raw_sections:
            if not isinstance(sec, dict):
                continue
            heading = str(sec.get("heading") or "Section").strip()
            paragraphs = [str(p).strip() for p in (sec.get("paragraphs") or []) if str(p).strip()]
            bullets = [str(b).strip() for b in (sec.get("bullets") or []) if str(b).strip()]
            table = sec.get("table")
            if not (isinstance(table, list) and all(isinstance(r, list) for r in table)):
                table = None
            sections.append(
                {
                    "heading": heading,
                    "paragraphs": paragraphs,
                    "bullets": bullets,
                    "table": table,
                }
            )

    if not sections:
        sections.append({"heading": title, "paragraphs": ["No content generated."], "bullets": [], "table": None})

    return {"title": title, "subtitle": subtitle, "sections": sections}


def validate_slides_structure(data: dict[str, Any], fallback_title: str = "Presentation") -> dict[str, Any]:
    title = str(data.get("title") or fallback_title).strip()
    raw_slides = data.get("slides") or []
    slides: list[dict[str, Any]] = []

    if isinstance(raw_slides, list):
        for idx, slide in enumerate(raw_slides):
            if not isinstance(slide, dict):
                continue
            layout = str(slide.get("layout") or ("title" if idx == 0 else "content"))
            if layout not in {"title", "content", "two_column", "table", "conclusion"}:
                layout = "content"
            slides.append(
                {
                    "id": f"s-{idx + 1}",
                    "title": str(slide.get("title") or f"Slide {idx + 1}").strip(),
                    "layout": layout,
                    "bullets": [str(b).strip() for b in (slide.get("bullets") or []) if str(b).strip()],
                    "right_bullets": [str(b).strip() for b in (slide.get("right_bullets") or []) if str(b).strip()],
                    "notes": str(slide.get("notes") or "").strip(),
                }
            )

    if not slides:
        slides.append({"id": "s-1", "title": title, "layout": "title", "bullets": [], "right_bullets": [], "notes": ""})

    return {"title": title, "slides": slides}
