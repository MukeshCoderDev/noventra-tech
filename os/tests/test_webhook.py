"""The website webhook: authentication, validation, idempotent storage and the team e-mail."""

import json
from datetime import timedelta

import pytest
from django.core import mail
from django.core.management import call_command
from django.utils import timezone

from noventra.submissions.models import Submission
from tests.conftest import DOC_BYTES, DOCX_BYTES, PDF_BYTES, TEAM, TOKEN, upload_file

pytestmark = pytest.mark.django_db

URL = "/api/v1/integrations/forms/"


def record(kind="contact", external_id=None, received_at=None, **fields):
    base = {
        "contact": {
            "name": "Ada Lovelace",
            "email": "ada@acme.example",
            "company": "Acme",
            "topic": "service",
            "service": "data-engineering",
            "goals": "We need a retrieval pipeline for our support archive.",
            "consent": "on",
        },
        "network": {
            "name": "Grace Hopper",
            "email": "grace@example.com",
            "expertise": "Engineering",
            "languages": "English, French",
            "experience": "Twenty years leading platform teams and mentoring engineers across four countries.",
            "consent": "on",
        },
        "application": {
            "firstName": "Alan",
            "lastName": "Turing",
            "email": "Alan@Example.com",
            "phone": "+44 1234",
            "country": "United Kingdom",
            "timezone": "Europe/London",
            "role": "data-engineer",
            "profileUrl": "https://example.com/alan",
            "coverNote": (
                "I would like to build reliable data platforms with your team and have done so for eight years."
            ),
            "consent": "on",
        },
    }[kind]
    base.update(fields)
    return {
        "id": external_id or f"{kind.upper()}-20261230-ABCD1234",
        "kind": kind,
        "receivedAt": (received_at or timezone.now()).isoformat(),
        "ipHash": "0123456789abcdef",
        "fields": base,
    }


def application_record(**changes):
    data = record("application", **changes)
    data["upload"] = {"storedName": "", "originalName": "alan.pdf", "size": len(PDF_BYTES), "kind": "pdf"}
    return data


def post_record(client, data, file=None, token=TOKEN):
    """Mirrors `WebhookSubmissionStore`: multipart with a JSON `record` part and an optional file."""
    extra = {"HTTP_AUTHORIZATION": f"Bearer {token}"} if token else {}
    payload = {"record": json.dumps(data)}
    if file is not None:
        payload["file"] = file
    return client.post(URL, payload, format="multipart", **extra)


def inbox():
    return mail.outbox


# ------------------------------------------------------------------ authentication


def test_webhook_authentication(anon):
    missing = post_record(anon, record(), token=None)
    assert missing.status_code == 401 and missing.json()["code"] == "invalid_webhook_token"
    assert post_record(anon, record(), token="wrong-token-wrong-token-wrong-token").status_code == 401
    assert Submission.objects.count() == 0 and inbox() == []
    ok = anon.get(URL, HTTP_AUTHORIZATION=f"Bearer {TOKEN}")
    assert ok.status_code == 200 and ok.json()["status"] == "ok"
    assert anon.get(URL).status_code == 401


def test_unconfigured_webhook(anon, settings):
    settings.FORMS_WEBHOOK_TOKEN = ""
    response = post_record(anon, record(), token="")
    assert response.status_code == 400 and response.json()["code"] == "webhook_not_configured"


# ------------------------------------------------------------------ applications (the point of the service)


def test_application_is_stored_and_emailed_with_the_resume(anon, clean_uploads):
    response = post_record(anon, application_record(), file=upload_file("Alan Turing CV.pdf"))
    assert response.status_code == 201, response.json()
    body = response.json()
    assert body["kind"] == "application" and body["status"] == "received" and body["emailed"] is True
    assert body["external_id"] == "APPLICATION-20261230-ABCD1234" and "Idempotency-Replayed" not in response.headers

    stored = Submission.objects.get()
    assert stored.full_name == "Alan Turing" and stored.email == "alan@example.com"
    assert stored.role == "data-engineer" and stored.cover_note.startswith("I would like")
    assert stored.country == "United Kingdom" and stored.profile_url == "https://example.com/alan"
    assert stored.consent_at is not None and stored.ip_hash == "0123456789abcdef"
    assert stored.emailed_at is not None and stored.email_error == ""

    # the résumé is stored privately under a generated name, never the visitor's
    stored.file.open("rb")
    assert stored.file.read() == PDF_BYTES
    path = clean_uploads / "applications" / "APPLICATION-20261230-ABCD1234.pdf"
    assert path.exists() and path.stat().st_mode & 0o777 == 0o600
    assert stored.original_filename == "Alan Turing CV.pdf"

    # one e-mail to the team, with the résumé attached and Reply pointing at the candidate
    assert len(inbox()) == 1
    message = inbox()[0]
    assert message.to == [TEAM] and message.reply_to == ["alan@example.com"]
    assert message.subject == "New application — Alan Turing (Data engineer)"
    assert "Alan Turing" in message.body and "alan@example.com" in message.body and "United Kingdom" in message.body
    assert "Cover note" in message.body and "I would like to build" in message.body
    assert "Résumé: Alan Turing CV.pdf" in message.body and stored.reference in message.body
    assert len(message.attachments) == 1
    filename, content, mimetype = message.attachments[0]
    assert filename == "Alan Turing CV.pdf" and content == PDF_BYTES and mimetype == "application/pdf"
    assert len(message.alternatives) == 1 and message.alternatives[0][1] == "text/html"
    html_body = message.alternatives[0][0]
    assert "New careers application" in html_body
    # rows are real markup (not escaped text) and every value is HTML-escaped
    assert "<tr><th" in html_body and "&lt;tr&gt;" not in html_body
    assert "Alan Turing" in html_body and "https://example.com/alan" in html_body
    assert "I would like to build" in html_body and "📎 Résumé: Alan Turing CV.pdf" in html_body


def test_email_values_are_escaped(anon):
    data = application_record(lastName="<script>alert(1)</script>")
    assert post_record(anon, data, file=upload_file("cv.pdf")).status_code == 201
    html_body = inbox()[0].alternatives[0][0]
    assert "<script>" not in html_body and "&lt;script&gt;" in html_body


def test_docx_and_doc_resumes_are_accepted(anon):
    for name, content, ext in (("cv.docx", DOCX_BYTES, "docx"), ("cv.doc", DOC_BYTES, "doc")):
        data = application_record()
        data["id"] = f"APPLICATION-20261230-{ext.upper()}00001"
        response = post_record(anon, data, file=upload_file(name, content))
        assert response.status_code == 201, response.json()
        message = inbox()[-1]
        assert message.attachments[0][0] == name and message.attachments[0][2] in {
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "application/msword",
        }


def test_replay_is_idempotent(anon):
    first = post_record(anon, application_record(), file=upload_file("alan.pdf"))
    replay = post_record(anon, application_record(), file=upload_file("alan.pdf"))
    assert replay.status_code == 200
    assert replay.headers["Idempotency-Replayed"] == "true"
    assert replay.json()["id"] == first.json()["id"]
    assert Submission.objects.count() == 1 and len(inbox()) == 1


def test_retry_after_a_failed_email_sends_exactly_once(anon, monkeypatch):
    """SMTP is down for the first delivery: the website retries and the e-mail goes out once."""
    from noventra.submissions import email

    real_send = email.send_notification
    calls = {"n": 0}

    def flaky(submission):
        calls["n"] += 1
        if calls["n"] == 1:
            raise RuntimeError("connection refused")
        return real_send(submission)

    monkeypatch.setattr(email, "send_notification", flaky)
    first = post_record(anon, application_record(), file=upload_file("alan.pdf"))
    assert first.status_code == 503 and first.json()["code"] == "email_delivery_failed"
    stored = Submission.objects.get()
    assert stored.emailed_at is None and "connection refused" in stored.email_error
    assert stored.file  # the submission and its résumé are safe regardless
    assert inbox() == []

    retry = post_record(anon, application_record(), file=upload_file("alan.pdf"))
    assert retry.status_code == 200 and retry.headers["Idempotency-Replayed"] == "true"
    assert Submission.objects.count() == 1
    stored.refresh_from_db()
    assert stored.emailed_at is not None and stored.email_error == ""
    assert len(inbox()) == 1


def test_concurrent_duplicate_delivery_replays_instead_of_failing(anon, monkeypatch):
    first = post_record(anon, record())
    assert first.status_code == 201
    real_filter = Submission.objects.filter
    seen = {"count": 0}

    class _Empty:
        def first(self):
            return None

    def racy_filter(*args, **kwargs):
        seen["count"] += 1
        return _Empty() if seen["count"] == 1 else real_filter(*args, **kwargs)

    monkeypatch.setattr(Submission.objects, "filter", racy_filter)
    replay = post_record(anon, record())
    monkeypatch.undo()
    assert replay.status_code == 200 and replay.headers["Idempotency-Replayed"] == "true"
    assert Submission.objects.count() == 1 and len(inbox()) == 1


# ------------------------------------------------------------------ the other website forms share the pipe


def test_contact_and_network_submissions_are_emailed(anon):
    contact = post_record(anon, record())
    assert contact.status_code == 201 and contact.json()["resume_status"] == "missing"
    row = Submission.objects.get()
    assert row.full_name == "Ada Lovelace" and row.company == "Acme" and row.topic == "service"
    message = inbox()[0]
    assert message.subject == "New enquiry — Ada Lovelace (Discuss a service)"
    assert message.attachments == [] and message.reply_to == ["ada@acme.example"]
    assert "Project goals" in message.body and "retrieval pipeline" in message.body

    network = post_record(anon, record("network"))
    assert network.status_code == 201
    row = Submission.objects.get(pk=network.json()["id"])
    assert row.expertise == "Engineering" and "Twenty years" in row.experience
    assert inbox()[1].subject == "New expert-network application — Grace Hopper (Engineering)"


def test_open_application_and_pretty_topics(anon):
    data = application_record(role="open", profileUrl="")
    response = post_record(anon, data, file=upload_file("cv.pdf"))
    assert response.status_code == 201
    assert inbox()[0].subject == "New application — Alan Turing (Open application)"
    post_record(anon, record(topic="partnership"))
    assert inbox()[1].subject == "New enquiry — Ada Lovelace (Partnerships)"


# ------------------------------------------------------------------ validation


def test_invalid_records_are_rejected(anon):
    bad_topic = post_record(anon, record(topic="gambling"))
    assert bad_topic.status_code == 400 and "topic" in bad_topic.json()["detail"]["fields"]
    no_consent = post_record(anon, record(consent="off"))
    assert no_consent.status_code == 400 and "consent" in no_consent.json()["detail"]["fields"]
    assert post_record(anon, record(name="")).status_code == 400
    assert post_record(anon, record(external_id="not a reference")).status_code == 400
    assert post_record(anon, record("application")).status_code == 400  # no résumé declared
    malformed = anon.post(URL, {"record": "{not json"}, format="multipart", HTTP_AUTHORIZATION=f"Bearer {TOKEN}")
    assert malformed.status_code == 400
    unknown = record()
    unknown["surprise"] = "x"  # unknown top-level key
    assert post_record(anon, unknown).status_code == 400
    assert Submission.objects.count() == 0 and inbox() == []


def test_unknown_form_fields_are_dropped_not_stored(anon):
    data = record()
    data["fields"]["unexpected"] = "not part of the form"
    assert post_record(anon, data).status_code == 201
    row = Submission.objects.get()
    assert not hasattr(row, "unexpected") and row.company == "Acme"


def test_receiver_rechecks_email_links_and_the_senders_clock(anon):
    pdf = upload_file("alan.pdf")
    month_ago = timezone.now() - timedelta(days=30)
    next_week = timezone.now() + timedelta(days=8)
    rejected = {
        "bad email": record(email="ada at acme dot example"),
        "stale timestamp": record(received_at=month_ago),
        "future timestamp": record(received_at=next_week),
        "non-http link": application_record(profileUrl="javascript:alert(1)"),
        "over-long link": application_record(profileUrl="https://example.com/" + "a" * 600),
    }
    for label, data in rejected.items():
        response = post_record(anon, data, file=pdf if data["kind"] == "application" else None)
        assert response.status_code == 400, (label, response.json())
    assert Submission.objects.count() == 0 and inbox() == []


def test_resume_content_is_verified(anon, settings):
    cases = {
        "wrong extension": (upload_file("cv.exe", b"MZ\x90\x00"), 415),
        "disguised executable": (upload_file("cv.pdf", b"MZ\x90\x00" + PDF_BYTES), 415),
        "empty": (upload_file("cv.pdf", b""), 400),
        "too large": (upload_file("cv.pdf", PDF_BYTES + b"\n" * 100), 413),
    }
    settings.MAX_UPLOAD_BYTES = 64
    for label, (file, status) in cases.items():
        response = post_record(anon, application_record(), file=file)
        assert response.status_code == status, (label, response.json())
    declared = post_record(anon, application_record())  # declares an upload, sends no file
    assert declared.status_code == 400
    assert Submission.objects.count() == 0 and inbox() == []


def test_404_and_405_are_json(anon):
    missing = anon.get("/api/v1/nothing/")
    assert missing.status_code == 404 and missing.json()["type"] == "error"
    wrong_method = anon.put(URL, {}, HTTP_AUTHORIZATION=f"Bearer {TOKEN}")
    assert wrong_method.status_code == 405 and {"GET", "POST"} <= set(wrong_method.headers["Allow"].split(", "))


# ------------------------------------------------------------------ operations


def test_health_endpoints(anon):
    live = anon.get("/api/v1/health/live/")
    assert live.status_code == 200 and live.json()["status"] == "ok"
    ready = anon.get("/api/v1/health/ready/")
    assert ready.status_code == 200
    assert ready.json()["checks"]["database"]["status"] == "ok"
    assert ready.json()["checks"]["migrations"] == {"status": "ok", "pending": 0}


def test_webhook_is_rate_limited_per_ip(anon, monkeypatch):
    from django.core.cache import cache

    from noventra.submissions.throttling import WebhookRateThrottle
    from noventra.submissions.views import FormsWebhookView

    # Throttle classes bind at class definition (none in the test settings); DRF caches
    # rates per settings object, so the tight rate is provided by a subclass here.
    class ThreePerMinute(WebhookRateThrottle):
        def get_rate(self):
            return "3/min"

    monkeypatch.setattr(FormsWebhookView, "throttle_classes", [ThreePerMinute])
    cache.clear()
    for i in range(3):
        assert post_record(anon, record(external_id=f"CONTACT-20261230-RATE{i:05d}")).status_code == 201
    limited = post_record(anon, record(external_id="CONTACT-20261230-RATE99999"))
    assert limited.status_code == 429 and limited.json()["code"] == "rate_limited"
    assert "Retry-After" in limited.headers
    assert Submission.objects.count() == 3
    health = anon.get("/api/v1/health/live/")  # health checks are never throttled
    assert health.status_code == 200


def test_request_id_is_echoed(anon):
    response = anon.get("/api/v1/health/live/", HTTP_X_REQUEST_ID="abc-123")
    assert response.headers["X-Request-ID"] == "abc-123"
    forged = anon.get("/api/v1/health/live/", HTTP_X_REQUEST_ID="bad id; drop table")
    assert response.headers["X-Request-ID"] != "bad id; drop table" and forged.headers["X-Request-ID"].isalnum()


def test_send_test_email_command(capsys):
    call_command("send_test_email", "someone@example.com")
    assert inbox()[0].to == ["someone@example.com"] and "test e-mail" in inbox()[0].subject
    with pytest.raises(Exception):  # noqa: B017 - CommandError: no address, no default
        from django.conf import settings

        settings.SUBMISSIONS_EMAIL = ""
        call_command("send_test_email")


# ------------------------------------------------------------------ admin (the safety net)


def test_staff_can_see_and_download_submissions(client, django_user_model, clean_uploads):
    post_record(client, application_record(), file=upload_file("Alan Turing CV.pdf"))
    assert len(inbox()) == 1
    submission = Submission.objects.get()
    staff = django_user_model.objects.create_user("staff", "staff@example.com", "pw", is_staff=True)
    client.force_login(staff)
    listing = client.get("/admin/submissions/submission/")
    assert listing.status_code == 200 and "Alan Turing" in listing.content.decode()
    download = client.get(f"/admin/submissions/submission/{submission.pk}/resume/")
    assert download.status_code == 200
    assert b"".join(download.streaming_content) == PDF_BYTES
    assert download.headers["Content-Disposition"].endswith('filename="Alan Turing CV.pdf"')
    client.logout()
    assert client.get("/admin/submissions/submission/").status_code == 302  # login required
