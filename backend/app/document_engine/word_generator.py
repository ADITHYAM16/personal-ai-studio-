"""Word (.docx) document generator using python-docx."""
from io import BytesIO
from typing import Any
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt
from app.document_engine.html_parser import parse_html_blocks


def _add_page_number_field(run) -> None:
    fld_char1 = OxmlElement("w:fldChar")
    fld_char1.set(qn("w:fldCharType"), "begin")
    instr_text = OxmlElement("w:instrText")
    instr_text.set(qn("xml:space"), "preserve")
    instr_text.text = "PAGE"
    fld_char2 = OxmlElement("w:fldChar")
    fld_char2.set(qn("w:fldCharType"), "separate")
    fld_char3 = OxmlElement("w:fldChar")
    fld_char3.set(qn("w:fldCharType"), "end")
    run._r.append(fld_char1)
    run._r.append(instr_text)
    run._r.append(fld_char2)
    run._r.append(fld_char3)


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


def generate_docx_bytes(
    title: str,
    html: str = "",
    structured: dict[str, Any] | None = None,
    options: dict[str, Any] | None = None,
) -> bytes:
    opts = options or {}
    font_name = str(opts.get("font") or "Calibri")
    font_size = int(opts.get("fontSize") or 11)
    page_size = str(opts.get("pageSize") or "A4").upper()
    include_title_page = bool(opts.get("titlePage", False))

    doc = Document()
    section = doc.sections[0]
    if page_size == "LETTER":
        section.page_width = Inches(8.5)
        section.page_height = Inches(11.0)
    else:
        section.page_width = Inches(8.27)
        section.page_height = Inches(11.69)

    normal_style = doc.styles["Normal"]
    normal_style.font.name = font_name
    normal_style.font.size = Pt(font_size)

    # Header and Footer with page number
    header = section.header
    hp = header.paragraphs[0]
    hp.text = str(opts.get("header") or title)
    hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT

    footer = section.footer
    fp = footer.paragraphs[0]
    fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    fp.add_run(f"{opts.get('footer') or 'Personal AI Studio'}  |  Page ")
    _add_page_number_field(fp.add_run())

    if include_title_page:
        tp = doc.add_paragraph()
        tp.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = tp.add_run(title)
        run.bold = True
        run.font.size = Pt(26)
        doc.add_page_break()

    blocks = _blocks_from_structured(structured) if structured else parse_html_blocks(html, fallback_title=title)

    for block in blocks:
        btype = block.get("type")
        if btype == "h1":
            doc.add_heading(block["text"], level=1)
        elif btype == "h2":
            doc.add_heading(block["text"], level=2)
        elif btype == "h3":
            doc.add_heading(block["text"], level=3)
        elif btype == "li":
            doc.add_paragraph(block["text"], style="List Bullet")
        elif btype == "page_break":
            doc.add_page_break()
        elif btype == "table":
            rows = block.get("rows") or []
            if rows:
                cols = max(len(r) for r in rows)
                table = doc.add_table(rows=len(rows), cols=cols)
                table.style = "Table Grid"
                for r_idx, row in enumerate(rows):
                    for c_idx in range(cols):
                        val = str(row[c_idx]) if c_idx < len(row) else ""
                        cell = table.cell(r_idx, c_idx)
                        cell.text = val
                        if r_idx == 0 and cell.paragraphs[0].runs:
                            cell.paragraphs[0].runs[0].bold = True
        else:
            doc.add_paragraph(block.get("text", ""))

    buf = BytesIO()
    doc.save(buf)
    data = buf.getvalue()
    # Validate readable DOCX
    Document(BytesIO(data))
    return data
