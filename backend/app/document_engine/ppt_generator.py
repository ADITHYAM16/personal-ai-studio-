"""PowerPoint (.pptx) presentation generator using python-pptx."""
from io import BytesIO
from typing import Any
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.util import Inches, Pt
from app.document_engine.html_parser import parse_html_blocks

THEME_COLORS = {
    "slate indigo": (RGBColor(30, 27, 75), RGBColor(79, 70, 229), RGBColor(248, 250, 252)),
    "midnight": (RGBColor(15, 23, 42), RGBColor(56, 189, 248), RGBColor(241, 245, 249)),
    "warm sand": (RGBColor(68, 64, 60), RGBColor(217, 119, 6), RGBColor(254, 252, 247)),
    "forest": (RGBColor(20, 83, 45), RGBColor(22, 163, 74), RGBColor(247, 254, 249)),
}


def _slides_from_html(title: str, html: str) -> list[dict[str, Any]]:
    blocks = parse_html_blocks(html, fallback_title=title)
    slides: list[dict[str, Any]] = [{"title": title, "layout": "title", "bullets": []}]
    current: dict[str, Any] | None = None
    for b in blocks:
        if b["type"] in {"h1", "h2"}:
            if current and current["bullets"]:
                slides.append(current)
            current = {"title": b["text"], "layout": "content", "bullets": []}
        elif b["type"] in {"p", "li"}:
            if current is None:
                current = {"title": title, "layout": "content", "bullets": []}
            current["bullets"].append(b["text"][:220])
    if current and current["bullets"]:
        slides.append(current)
    return slides


def generate_pptx_bytes(
    title: str,
    slides: list[dict[str, Any]] | None = None,
    html: str | None = None,
    theme: str = "Slate Indigo",
) -> bytes:
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    primary, accent, bg_color = THEME_COLORS.get(theme.lower(), THEME_COLORS["slate indigo"])
    slide_list = slides if slides else _slides_from_html(title, html or "")

    for idx, s in enumerate(slide_list):
        layout_type = s.get("layout") or ("title" if idx == 0 else "content")
        blank_layout = prs.slide_layouts[6]
        slide = prs.slides.add_slide(blank_layout)

        bg = slide.background
        fill = bg.fill
        fill.solid()
        fill.fore_color.rgb = primary if layout_type == "title" else bg_color

        if layout_type == "title":
            tb = slide.shapes.add_textbox(Inches(1.0), Inches(2.4), Inches(11.3), Inches(2.5))
            tf = tb.text_frame
            tf.word_wrap = True
            p = tf.paragraphs[0]
            p.text = str(s.get("title") or title)
            p.font.size = Pt(42)
            p.font.bold = True
            p.font.color.rgb = RGBColor(255, 255, 255)
            for b in s.get("bullets", [])[:3]:
                sp = tf.add_paragraph()
                sp.text = str(b)
                sp.font.size = Pt(20)
                sp.font.color.rgb = RGBColor(226, 232, 240)
        elif layout_type == "two_column" and s.get("right_bullets"):
            _add_slide_header(slide, str(s.get("title") or "Slide"), primary, accent)
            _add_bullet_box(slide, s.get("bullets", []), Inches(0.8), Inches(1.6), Inches(5.6), Inches(5.0))
            _add_bullet_box(slide, s.get("right_bullets", []), Inches(6.9), Inches(1.6), Inches(5.6), Inches(5.0))
        elif s.get("table"):
            _add_slide_header(slide, str(s.get("title") or "Table"), primary, accent)
            rows = s["table"]
            cols = max(len(r) for r in rows)
            table_shape = slide.shapes.add_table(len(rows), cols, Inches(0.8), Inches(1.6), Inches(11.7), Inches(4.8))
            for r_i, row in enumerate(rows):
                for c_i in range(cols):
                    cell = table_shape.table.cell(r_i, c_i)
                    cell.text = str(row[c_i]) if c_i < len(row) else ""
        else:
            _add_slide_header(slide, str(s.get("title") or f"Slide {idx + 1}"), primary, accent)
            _add_bullet_box(slide, s.get("bullets", []), Inches(0.8), Inches(1.6), Inches(11.7), Inches(5.2))

        if s.get("notes"):
            slide.notes_slide.notes_text_frame.text = str(s["notes"])

    buf = BytesIO()
    prs.save(buf)
    data = buf.getvalue()
    # Validate readable PPTX
    Presentation(BytesIO(data))
    return data


def _add_slide_header(slide, text: str, primary: RGBColor, accent: RGBColor) -> None:
    tb = slide.shapes.add_textbox(Inches(0.8), Inches(0.5), Inches(11.7), Inches(0.85))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = text
    p.font.size = Pt(28)
    p.font.bold = True
    p.font.color.rgb = primary

    bar = slide.shapes.add_shape(1, Inches(0.8), Inches(1.3), Inches(1.6), Inches(0.06))
    bar.fill.solid()
    bar.fill.fore_color.rgb = accent
    bar.line.fill.background()


def _add_bullet_box(slide, bullets: list[str], left, top, width, height) -> None:
    tb = slide.shapes.add_textbox(left, top, width, height)
    tf = tb.text_frame
    tf.word_wrap = True
    for idx, bullet in enumerate(bullets):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        p.text = f"• {bullet}"
        p.font.size = Pt(18)
        p.space_after = Pt(10)
        p.font.color.rgb = RGBColor(30, 41, 59)
