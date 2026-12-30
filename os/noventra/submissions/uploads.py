"""
Upload validation: size, extension and magic bytes.

The browser-supplied MIME type is never trusted; a PDF, DOCX or DOC must start with
its file signature.
"""

from __future__ import annotations

import hashlib
import re
from dataclasses import dataclass

from django.core.files.uploadedfile import UploadedFile

from noventra.submissions.exceptions import PayloadTooLargeError, UnsupportedFileTypeError, ValidationError

_SIGNATURES: tuple[tuple[bytes, str], ...] = (
    (b"%PDF-", "pdf"),
    (b"PK\x03\x04", "docx"),
    (b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1", "doc"),
)

CONTENT_TYPES = {
    "pdf": "application/pdf",
    "docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "doc": "application/msword",
}

_SAFE_NAME = re.compile(r"[^A-Za-z0-9._ -]+")  # spaces stay: the name is shown to the team


@dataclass(frozen=True, slots=True)
class ValidatedUpload:
    extension: str
    content_type: str
    size: int
    checksum: str
    content: bytes
    original_name: str


def sniff_signature(head: bytes) -> str | None:
    for signature, kind in _SIGNATURES:
        if head.startswith(signature):
            return kind
    return None


def sanitize_filename(name: str) -> str:
    """Strip paths and control characters; keep a readable, filesystem-safe name."""
    base = (name or "resume").replace("\\", "/").rsplit("/", 1)[-1]
    base = _SAFE_NAME.sub("_", base).strip("._") or "resume"
    return base[:100]


def validate_upload(uploaded: UploadedFile | None, *, max_bytes: int, allowed_extensions) -> ValidatedUpload:
    if uploaded is None or uploaded.size == 0:
        raise ValidationError({"file": ["The uploaded file is empty."]})
    if uploaded.size > max_bytes:
        raise PayloadTooLargeError({"file": [f"File must be {max_bytes // (1024 * 1024)} MB or smaller."]})

    name = uploaded.name or ""
    extension = name.rsplit(".", 1)[-1].lower() if "." in name else ""
    if extension not in set(allowed_extensions):
        raise UnsupportedFileTypeError({"file": [f"File type '{extension or 'unknown'}' is not supported."]})

    content = uploaded.read()
    uploaded.seek(0)
    if len(content) > max_bytes:
        raise PayloadTooLargeError({"file": [f"File must be {max_bytes // (1024 * 1024)} MB or smaller."]})
    if not content:
        raise ValidationError({"file": ["The uploaded file is empty."]})
    if sniff_signature(content[:8]) != extension:
        raise UnsupportedFileTypeError({"file": ["The file content does not match its extension."]})

    return ValidatedUpload(
        extension=extension,
        content_type=CONTENT_TYPES[extension],
        size=len(content),
        checksum=hashlib.sha256(content).hexdigest(),
        content=content,
        original_name=sanitize_filename(name or f"resume.{extension}"),
    )
