"""The notification e-mail the team receives for every website submission."""

from __future__ import annotations

from datetime import datetime
from datetime import timezone as dt_timezone

from django.conf import settings
from django.core.mail import EmailMultiAlternatives
from django.utils.html import escape, format_html, mark_safe

from noventra.submissions.models import Submission
from noventra.submissions.serializers import CONTACT_TOPICS
from noventra.submissions.uploads import CONTENT_TYPES

SUBJECTS = {
    Submission.Kind.CONTACT: "New enquiry — {name} ({topic})",
    Submission.Kind.NETWORK: "New expert-network application — {name} ({expertise})",
    Submission.Kind.APPLICATION: "New application — {name} ({role})",
}
HEADINGS = {
    Submission.Kind.CONTACT: "New contact enquiry",
    Submission.Kind.NETWORK: "New expert-network application",
    Submission.Kind.APPLICATION: "New careers application",
}


def _pretty(value: str) -> str:
    """`data-engineering` → `Data engineering`."""
    return value.replace("-", " ").replace("_", " ").strip().capitalize()


def _rows(submission: Submission) -> list[tuple[str, str]]:
    kind = submission.kind
    rows = [("Name", submission.full_name), ("Email", submission.email)]
    if kind == Submission.Kind.CONTACT:
        rows += [
            ("Company", submission.company),
            ("Topic", CONTACT_TOPICS.get(submission.topic, submission.topic)),
            ("Service", _pretty(submission.service) if submission.service else ""),
        ]
    elif kind == Submission.Kind.NETWORK:
        rows += [("Expertise", submission.expertise), ("Languages", submission.languages)]
    else:
        rows += [
            ("Phone", submission.phone),
            ("Country", submission.country),
            ("Time zone", submission.timezone),
            ("Role", _pretty(submission.role) if submission.role != "open" else "Open application"),
            ("Profile", submission.profile_url),
        ]
    rows += [
        ("Received", datetime.now(dt_timezone.utc).strftime("%d %b %Y %H:%M UTC")),
        ("Reference", submission.reference),
    ]
    return [(label, value) for label, value in rows if value]


def _paragraph(submission: Submission) -> tuple[str, str] | None:
    if submission.kind == Submission.Kind.CONTACT:
        return "Project goals", submission.goals
    if submission.kind == Submission.Kind.NETWORK:
        return "Experience", submission.experience
    return "Cover note", submission.cover_note


def _resume_line(submission: Submission) -> str | None:
    if not submission.file:
        return None
    size_kb = max(1, round(submission.file.size / 1024))
    return f"Résumé: {submission.original_filename} ({size_kb} KB) — attached"


def subject_of(submission: Submission) -> str:
    detail = {"contact": CONTACT_TOPICS.get(submission.topic, submission.topic), "network": submission.expertise}
    detail["application"] = _pretty(submission.role) if submission.role != "open" else "Open application"
    return SUBJECTS[submission.kind].format(
        name=submission.full_name, topic=detail["contact"], expertise=detail["network"], role=detail["application"]
    )


def plain_text(submission: Submission) -> str:
    lines = [HEADINGS[submission.kind], "=" * 44]
    width = max(len(label) for label, _ in _rows(submission))
    lines += [f"{label.ljust(width)} : {value}" for label, value in _rows(submission)]
    paragraph = _paragraph(submission)
    if paragraph:
        lines += ["", paragraph[0], "-" * len(paragraph[0]), paragraph[1]]
    resume = _resume_line(submission)
    if resume:
        lines += ["", resume]
    lines += ["", f"Sent by the {settings.TEAM_NAME} website. 'Reply' goes to the sender."]
    return "\n".join(lines) + "\n"


_ROW_HTML = (
    '<tr><th style="text-align:left;padding:4px 12px 4px 0;vertical-align:top;'
    'color:#666;font-weight:500;">{}</th><td style="padding:4px 0;">{}</td></tr>'
)
_PARAGRAPH_HTML = (
    '<h3 style="margin:20px 0 6px;font-size:14px;">{}</h3>'
    '<p style="margin:0;white-space:pre-wrap;line-height:1.6;">{}</p>'
)
_PAGE_HTML = (
    '<div style="font-family:Helvetica,Arial,sans-serif;font-size:14px;color:#16181b;max-width:640px;">'
    "<h2 style='margin:0 0 12px;font-size:18px;font-weight:600;'>{}</h2>"
    '<table style="border-collapse:collapse;font-size:14px;">{}</table>{}{}'
    '<p style="margin:24px 0 0;color:#888;font-size:12px;">Sent by the {team} website. '
    "“Reply” goes to the sender.</p></div>"
)


def html(submission: Submission) -> str:
    # Each row is built with format_html (values escaped); mark_safe keeps the assembled
    # rows from being escaped a second time when the page template is filled in.
    rows = mark_safe(
        "".join(format_html(_ROW_HTML, escape(label), escape(value)) for label, value in _rows(submission))
    )
    paragraph = _paragraph(submission)
    paragraph_html = format_html(_PARAGRAPH_HTML, escape(paragraph[0]), escape(paragraph[1])) if paragraph else ""
    resume = _resume_line(submission)
    resume_html = format_html('<p style="margin:16px 0 0;">📎 {}</p>', escape(resume)) if resume else ""
    return format_html(
        _PAGE_HTML,
        escape(HEADINGS[submission.kind]),
        rows,
        paragraph_html,
        resume_html,
        team=escape(settings.TEAM_NAME),
    )


def build_message(submission: Submission) -> EmailMultiAlternatives:
    """The e-mail to the team; the résumé is attached and 'Reply' addresses the sender."""
    message = EmailMultiAlternatives(
        subject=subject_of(submission),
        body=plain_text(submission),
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=[settings.SUBMISSIONS_EMAIL],
        reply_to=[submission.email],
    )
    message.attach_alternative(html(submission), "text/html")
    if submission.file:
        extension = submission.file.name.rsplit(".", 1)[-1].lower()
        with submission.file.open("rb") as handle:
            message.attach(
                submission.original_filename or "resume",
                handle.read(),
                CONTENT_TYPES.get(extension, "application/octet-stream"),
            )
    return message


def send_notification(submission: Submission) -> int:
    """Send through the configured `default` mailer. Raises on any delivery failure."""
    from django.core.mail import mailers

    return mailers.default.send_messages([build_message(submission)])
