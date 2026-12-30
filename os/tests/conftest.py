"""Shared fixtures: a configured webhook token, an empty inbox and a clean upload dir."""

import shutil
from pathlib import Path

import pytest
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile

TOKEN = "forms-webhook-secret-token-0123456789abcdef"
TEAM = "applications@noventra.example"

PDF_BYTES = b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n1 0 obj << /Type /Catalog >> endobj\n%%EOF\n"
DOCX_BYTES = b"PK\x03\x04" + b"\x00" * 64
DOC_BYTES = b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1" + b"\x00" * 64


def upload_file(name: str, content=PDF_BYTES) -> SimpleUploadedFile:
    return SimpleUploadedFile(name, content)


@pytest.fixture(autouse=True)
def webhook_settings(settings):
    settings.FORMS_WEBHOOK_TOKEN = TOKEN
    settings.SUBMISSIONS_EMAIL = TEAM
    settings.ALLOWED_UPLOAD_EXTENSIONS = ("pdf", "docx", "doc")
    cache.clear()
    yield settings
    cache.clear()


@pytest.fixture(autouse=True)
def clean_uploads(settings):
    root = Path(settings.MEDIA_ROOT)
    shutil.rmtree(root, ignore_errors=True)
    yield root
    shutil.rmtree(root, ignore_errors=True)


@pytest.fixture
def anon():
    from rest_framework.test import APIClient

    return APIClient()
