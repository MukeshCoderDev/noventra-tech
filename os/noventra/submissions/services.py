"""Inbound website submissions: idempotent storage, résumé storage and the team e-mail."""

from __future__ import annotations

import logging

from django.core.files.base import ContentFile
from django.db import transaction
from django.utils import timezone

from noventra.submissions import email
from noventra.submissions.exceptions import EmailDeliveryError, ValidationError
from noventra.submissions.models import Submission

logger = logging.getLogger("noventra.submissions")


def _truncate(value, limit: int) -> str:
    return (value or "").strip()[:limit]


def map_fields(kind: str, fields: dict) -> dict:
    """Map the website's field names onto typed columns for the given kind."""
    if kind == Submission.Kind.CONTACT:
        return {
            "full_name": _truncate(fields.get("name"), 160),
            "company": _truncate(fields.get("company"), 120),
            "topic": _truncate(fields.get("topic"), 16),
            "service": _truncate(fields.get("service"), 60),
            "goals": _truncate(fields.get("goals"), 4000),
        }
    if kind == Submission.Kind.NETWORK:
        return {
            "full_name": _truncate(fields.get("name"), 160),
            "expertise": _truncate(fields.get("expertise"), 40),
            "languages": _truncate(fields.get("languages"), 120),
            "experience": _truncate(fields.get("experience"), 3000),
        }
    return {
        "full_name": _truncate(f"{fields.get('firstName', '')} {fields.get('lastName', '')}", 160),
        "phone": _truncate(fields.get("phone"), 40),
        "country": _truncate(fields.get("country"), 80),
        "timezone": _truncate(fields.get("timezone"), 64),
        "role": _truncate(fields.get("role"), 60),
        "profile_url": _truncate(fields.get("profileUrl"), 500),
        "cover_note": _truncate(fields.get("coverNote"), 4000),
    }


def _store_resume(submission: Submission, validated_upload) -> None:
    filename = f"{submission.reference}.{validated_upload.extension}"
    submission.file.save(filename, ContentFile(validated_upload.content), save=False)
    submission.original_filename = validated_upload.original_name
    submission.save(update_fields=["file", "original_filename"])


def _deliver(submission: Submission) -> None:
    """Send the notification (idempotent: only until it has succeeded once)."""
    if submission.emailed_at is not None:
        return
    try:
        email.send_notification(submission)
    except Exception as exc:  # SMTP outages must surface, never lose the submission
        submission.email_error = str(exc)[:2000]
        submission.save(update_fields=["email_error"])
        logger.error("Notification e-mail failed for %s: %s", submission.reference, exc)
        raise EmailDeliveryError() from exc
    submission.emailed_at = timezone.now()
    submission.email_error = ""
    submission.save(update_fields=["emailed_at", "email_error"])


def receive_submission(*, record: dict, validated_upload) -> tuple[Submission, bool]:
    """Store a validated webhook record once per `reference`, then e-mail the team.

    Returns `(submission, created)`. A retry of an already-stored submission never
    stores a second copy and never sends a second e-mail — but if the first attempt
    failed to send, the retry sends it.
    """
    fields = record["fields"]
    mapped = map_fields(record["kind"], fields)
    if not mapped.get("full_name"):
        raise ValidationError({"fields": {"name": "A name is required."}})

    # `get_or_create` is race-safe on the unique `reference`: a concurrent duplicate
    # delivery loses the insert and replays the row that won.
    with transaction.atomic():
        submission, created = Submission.objects.get_or_create(
            reference=record["id"],
            defaults={
                "kind": record["kind"],
                "received_at": record["receivedAt"],
                "ip_hash": record["ipHash"],
                "email": (fields.get("email") or "").strip().lower(),
                "consent_at": record["receivedAt"],
                **mapped,
            },
        )
        if created and validated_upload is not None:
            _store_resume(submission, validated_upload)
        elif validated_upload is not None and not submission.file:
            _store_resume(submission, validated_upload)  # the first attempt failed before storing the file

    _deliver(submission)
    return submission, created
