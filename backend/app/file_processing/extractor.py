"""Secure text extraction and chunking for PDF, DOCX, and TXT uploads."""
from io import BytesIO
from pathlib import Path
import re
from docx import Document
from pypdf import PdfReader
from app.core.exceptions import BadRequestError

ALLOWED_EXTENSIONS = {"pdf", "docx", "txt"}
MAX_EXTRACTED_CHARS = 250_000


def sanitize_filename(filename: str) -> str:
    base = Path(filename or "upload.txt").name
    cleaned = re.sub(r"[^A-Za-z0-9._-]+", "_", base).strip("._")
    return cleaned or "upload.txt"


def validate_upload(filename: str, size_bytes: int, max_bytes: int) -> str:
    safe_name = sanitize_filename(filename)
    ext = safe_name.rsplit(".", 1)[-1].lower() if "." in safe_name else ""
    if ext not in ALLOWED_EXTENSIONS:
        raise BadRequestError(f"Unsupported file type '.{ext}'. Allowed: PDF, DOCX, TXT.")
    if size_bytes <= 0:
        raise BadRequestError("Uploaded file is empty.")
    if size_bytes > max_bytes:
        raise BadRequestError(f"File '{safe_name}' exceeds the maximum allowed size.")
    return ext


def extract_text(content: bytes, ext: str) -> str:
    if ext == "txt":
        try:
            text = content.decode("utf-8")
        except UnicodeDecodeError:
            text = content.decode("latin-1", errors="replace")
        return text[:MAX_EXTRACTED_CHARS].strip()

    if ext == "docx":
        try:
            doc = Document(BytesIO(content))
            parts = [p.text for p in doc.paragraphs if p.text.strip()]
            for table in doc.tables:
                for row in table.rows:
                    cells = [c.text.strip() for c in row.cells if c.text.strip()]
                    if cells:
                        parts.append(" | ".join(cells))
            return "\n".join(parts)[:MAX_EXTRACTED_CHARS].strip()
        except Exception as exc:
            raise BadRequestError(f"Could not extract text from DOCX: {exc}") from exc

    if ext == "pdf":
        try:
            reader = PdfReader(BytesIO(content))
            if reader.is_encrypted:
                raise BadRequestError("Encrypted PDF files are not supported.")
            pages = [(page.extract_text() or "").strip() for page in reader.pages]
            return "\n\n".join(p for p in pages if p)[:MAX_EXTRACTED_CHARS].strip()
        except BadRequestError:
            raise
        except Exception as exc:
            raise BadRequestError(f"Could not extract text from PDF: {exc}") from exc

    raise BadRequestError(f"Unsupported file extension: {ext}")


def chunk_text(text: str, chunk_size: int = 4000, overlap: int = 300) -> list[str]:
    if not text:
        return []
    chunks: list[str] = []
    start = 0
    while start < len(text):
        end = min(start + chunk_size, len(text))
        chunks.append(text[start:end])
        if end == len(text):
            break
        start = max(end - overlap, start + 1)
    return chunks
