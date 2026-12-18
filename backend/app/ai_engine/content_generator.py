"""High-level AI content generation service."""
from typing import Any
from app.ai_engine.content_validator import (
    parse_json_payload,
    validate_document_structure,
    validate_slides_structure,
)
from app.ai_engine.document_planner import structured_to_html
from app.ai_engine.prompt_builder import (
    SYSTEM_GUARDRAILS,
    build_analysis_prompt,
    build_document_prompt,
    build_slides_prompt,
    build_summary_prompt,
)
from app.ai_engine.provider_factory import get_model_client


class ContentGenerator:
    def __init__(self, provider: str | None = None):
        self.client = get_model_client(provider)

    def generate_document(
        self,
        prompt: str,
        generation_type: str = "article",
        tone: str = "Professional",
        length: str = "Medium",
        language: str = "English",
        existing_content: str | None = None,
    ) -> dict[str, Any]:
        user_prompt = build_document_prompt(
            prompt=prompt,
            generation_type=generation_type,
            tone=tone,
            length=length,
            language=language,
            existing_content=existing_content,
        )
        raw = self.client.generate_json(SYSTEM_GUARDRAILS, user_prompt)
        structured = validate_document_structure(parse_json_payload(raw), fallback_title=prompt[:60])
        html = structured_to_html(structured)
        return {
            "title": structured["title"],
            "html": html,
            "structured": structured,
            "slides": [],
            "provider": self.client.provider_name,
            "model": self.client.model_name,
        }

    def generate_slides(
        self,
        topic: str,
        instructions: str = "",
        slide_count: int = 8,
        audience: str = "General",
        tone: str = "Professional",
        language: str = "English",
    ) -> dict[str, Any]:
        user_prompt = build_slides_prompt(
            topic=topic,
            instructions=instructions,
            slide_count=slide_count,
            audience=audience,
            tone=tone,
            language=language,
        )
        raw = self.client.generate_json(SYSTEM_GUARDRAILS, user_prompt)
        structured = validate_slides_structure(parse_json_payload(raw), fallback_title=topic)
        return {
            "title": structured["title"],
            "html": "",
            "structured": structured,
            "slides": structured["slides"],
            "provider": self.client.provider_name,
            "model": self.client.model_name,
        }

    def summarize(self, text: str, max_bullets: int = 6, language: str = "English") -> dict[str, Any]:
        user_prompt = build_summary_prompt(text=text, max_bullets=max_bullets, language=language)
        raw = self.client.generate_json(SYSTEM_GUARDRAILS, user_prompt)
        data = parse_json_payload(raw)
        return {
            "title": str(data.get("title") or "Document Summary"),
            "summary": str(data.get("summary") or ""),
            "key_points": [str(p) for p in (data.get("key_points") or [])],
            "provider": self.client.provider_name,
            "model": self.client.model_name,
        }

    def analyze(self, text: str, question: str, action: str = "qa") -> dict[str, Any]:
        user_prompt = build_analysis_prompt(text=text, question=question, action=action)
        raw = self.client.generate_json(SYSTEM_GUARDRAILS, user_prompt)
        data = parse_json_payload(raw)
        return {
            "title": str(data.get("title") or "Analysis Result"),
            "answer": str(data.get("answer") or ""),
            "evidence": [str(e) for e in (data.get("evidence") or [])],
            "provider": self.client.provider_name,
            "model": self.client.model_name,
        }
