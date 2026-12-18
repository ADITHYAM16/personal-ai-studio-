"""PDF document generator using ReportLab."""
from io import BytesIO
from typing import Any
from xml.sax.saxutils import escape
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, LETTER, landscape
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
from app.document_engine.html_parser import parse_html_blocks

MARGIN_MAP = {
    "narrow": 0.5 * inch,
    "normal": 0.85 * inch,
    "wide": 1.2 * inch,
}

FONT_MAP = {
    "inter": "Helvetica",
    "calibri": "Helvetica",
    "arial": "Helvetica",
    "georgia": "Times-Roman",
    "times new roman": "Times-Roman",
    "courier new": "Courier",
}


def _blocks_from_structured(content: dict[str, Any]) -> list[dict[str, Any]]:
    blocks: list[dict[str, Any]] = []
    if content.get("title"):
        blocks.append({"type": "h1", "text": str(content["title"])})
    if content.get("subtitle"):
        blocks.append({"type": "p", "text": str(content["subtitle"])})
    for sec in content.get("sections", []):
        if sec.get("heading"):
            blocks.append({"type": "h2", "text": str(sec["heading"])})
        for p in sec.get("paragraphs", []):
            blocks.append({"type": "p", "text": str(p)})
        for b in sec.get("bullets", []):
            blocks.append({"type": "li", "text": str(b)})
        if sec.get("table"):
            blocks.append({"type": "table", "rows": sec["table"]})
    return blocks


def generate_pdf_bytes(
    title: str,
    html: str = "",
    structured: dict[str, Any] | None = None,
    options: dict[str, Any] | None = None,
) -> bytes:
    opts = options or {}
    size_key = str(opts.get("size") or opts.get("pageSize") or "A4").upper()
    pagesize = LETTER if size_key == "LETTER" else A4
    if str(opts.get("orientation") or "Portrait").lower() == "landscape":
        pagesize = landscape(pagesize)

    margin_val = MARGIN_MAP.get(str(opts.get("margin") or "Normal").lower(), MARGIN_MAP["normal"])
    font_name = FONT_MAP.get(str(opts.get("font") or "Helvetica").lower(), "Helvetica")
    font_size = int(opts.get("fontSize") or 11)
    header_text = str(opts.get("header") or "")
    footer_text = str(opts.get("footer") or "")
    show_page_numbers = bool(opts.get("pageNumbers", True))

    buf = BytesIO()
    doc = SimpleDocTemplate(
        buf,
        pagesize=pagesize,
        leftMargin=margin_val,
        rightMargin=margin_val,
        topMargin=margin_val,
        bottomMargin=margin_val,
        title=title,
    )

    styles = getSampleStyleSheet()
    h1_style = ParagraphStyle("H1", parent=styles["Heading1"], fontName=font_name, fontSize=20, spaceAfter=12)
    h2_style = ParagraphStyle("H2", parent=styles["Heading2"], fontName=font_name, fontSize=14, spaceBefore=10, spaceAfter=6)
    h3_style = ParagraphStyle("H3", parent=styles["Heading3"], fontName=font_name, fontSize=12, spaceBefore=8, spaceAfter=4)
    body_style = ParagraphStyle("Body", parent=styles["Normal"], fontName=font_name, fontSize=font_size, leading=font_size * 1.45, spaceAfter=8)
    bullet_style = ParagraphStyle("Bullet", parent=body_style, leftIndent=16, spaceAfter=4)

    blocks = _blocks_from_structured(structured) if structured else parse_html_blocks(html, fallback_title=title)
    story = []

    for block in blocks:
        btype = block.get("type")
        if btype == "h1":
            story.append(Paragraph(escape(block["text"]), h1_style))
        elif btype == "h2":
            story.append(Paragraph(escape(block["text"]), h2_style))
        elif btype == "h3":
            story.append(Paragraph(escape(block["text"]), h3_style))
        elif btype == "li":
            story.append(Paragraph(f"• {escape(block['text'])}", bullet_style))
        elif btype == "page_break":
            story.append(PageBreak())
        elif btype == "table":
            rows = block.get("rows") or []
            if rows:
                t = Table(rows, repeatRows=1)
                t.setStyle(
                    TableStyle(
                        [
                            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#EEF2FF")),
                            ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#1E1B4B")),
                            ("FONTNAME", (0, 0), (-1, 0), font_name),
                            ("FONTSIZE", (0, 0), (-1, -1), max(font_size - 1, 9)),
                            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
                            ("PADDING", (0, 0), (-1, -1), 6),
                        ]
                    )
                )
                story.append(t)
                story.append(Spacer(1, 10))
        else:
            story.append(Paragraph(escape(block.get("text", "")), body_style))

    def _draw_chrome(canvas, doc_obj):
        canvas.saveState()
        canvas.setFont("Helvetica", 9)
        canvas.setFillColor(colors.HexColor("#64748B"))
        width, height = pagesize
        if header_text:
            canvas.drawString(margin_val, height - margin_val * 0.55, header_text[:90])
        if footer_text:
            canvas.drawString(margin_val, margin_val * 0.45, footer_text[:90])
        if show_page_numbers:
            canvas.drawRightString(width - margin_val, margin_val * 0.45, f"Page {doc_obj.page}")
        canvas.restoreState()

    doc.build(story, onFirstPage=_draw_chrome, onLaterPages=_draw_chrome)
    data = buf.getvalue()
    if not data.startswith(b"%PDF"):
        raise ValueError("Generated PDF failed header validation.")
    return data
