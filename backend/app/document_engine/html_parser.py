"""Lightweight HTML-to-blocks parser for Word, PDF, and PPTX generators."""
from html.parser import HTMLParser
from typing import Any


class _BlockHTMLParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.blocks: list[dict[str, Any]] = []
        self._tag_stack: list[str] = []
        self._buf: list[str] = []
        self._table: list[list[str]] = []
        self._row: list[str] = []
        self._in_cell = False

    def handle_starttag(self, tag: str, attrs):
        tag = tag.lower()
        self._tag_stack.append(tag)
        if tag in {"h1", "h2", "h3", "p", "li"}:
            self._buf = []
        elif tag == "table":
            self._table = []
        elif tag == "tr":
            self._row = []
        elif tag in {"th", "td"}:
            self._in_cell = True
            self._buf = []
        elif tag == "hr":
            self.blocks.append({"type": "page_break"})

    def handle_endtag(self, tag: str):
        tag = tag.lower()
        if self._tag_stack and self._tag_stack[-1] == tag:
            self._tag_stack.pop()
        text = "".join(self._buf).strip()
        if tag in {"h1", "h2", "h3", "p", "li"} and text:
            self.blocks.append({"type": tag, "text": text})
            self._buf = []
        elif tag in {"th", "td"}:
            self._row.append(text)
            self._in_cell = False
            self._buf = []
        elif tag == "tr" and self._row:
            self._table.append(self._row)
            self._row = []
        elif tag == "table" and self._table:
            self.blocks.append({"type": "table", "rows": self._table})
            self._table = []

    def handle_data(self, data: str):
        if self._in_cell or any(t in {"h1", "h2", "h3", "p", "li"} for t in self._tag_stack):
            self._buf.append(data)


def parse_html_blocks(html: str, fallback_title: str = "Untitled") -> list[dict[str, Any]]:
    if not html or not html.strip():
        return [{"type": "h1", "text": fallback_title}]
    parser = _BlockHTMLParser()
    parser.feed(html)
    parser.close()
    if not parser.blocks:
        lines = [line.strip() for line in html.splitlines() if line.strip()]
        return [{"type": "p", "text": line} for line in lines] or [{"type": "h1", "text": fallback_title}]
    return parser.blocks
