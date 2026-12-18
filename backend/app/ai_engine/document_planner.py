"""Converts structured document plans to HTML for the frontend editor."""
from html import escape
from typing import Any


def structured_to_html(doc: dict[str, Any]) -> str:
    parts: list[str] = [f"<h1>{escape(doc.get('title', 'Untitled'))}</h1>"]
    subtitle = doc.get("subtitle")
    if subtitle:
        parts.append(f"<p><em>{escape(subtitle)}</em></p>")

    for sec in doc.get("sections", []):
        if sec.get("heading"):
            parts.append(f"<h2>{escape(sec['heading'])}</h2>")
        for para in sec.get("paragraphs", []):
            parts.append(f"<p>{escape(para)}</p>")
        bullets = sec.get("bullets") or []
        if bullets:
            items = "".join(f"<li>{escape(b)}</li>" for b in bullets)
            parts.append(f"<ul>{items}</ul>")
        table = sec.get("table")
        if table and len(table) > 0:
            rows_html = []
            for r_idx, row in enumerate(table):
                tag = "th" if r_idx == 0 else "td"
                cells = "".join(f"<{tag}>{escape(str(c))}</{tag}>" for c in row)
                rows_html.append(f"<tr>{cells}</tr>")
            parts.append(f"<table>{''.join(rows_html)}</table>")

    return "\n".join(parts)
