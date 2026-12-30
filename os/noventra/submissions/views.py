"""The website webhook, health checks and plain JSON error handlers."""

import json
import secrets

from django.conf import settings
from django.db import connection
from django.http import JsonResponse
from django.utils import timezone
from rest_framework import authentication, status
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from noventra.submissions import services
from noventra.submissions.exceptions import ValidationError
from noventra.submissions.middleware import get_request_id
from noventra.submissions.serializers import WebhookRecordSerializer
from noventra.submissions.uploads import validate_upload


class PassThroughAuthentication(authentication.BaseAuthentication):
    """Accepts any request so DRF still advertises `WWW-Authenticate` (keeps 401 a 401)."""

    def authenticate(self, request):
        return None

    def authenticate_header(self, request):
        return 'Bearer realm="webhook"'


class FormsWebhookView(APIView):
    """
    `POST /api/v1/integrations/forms/` — receives validated submissions from the Next.js site.

    Contract (matches `WebhookSubmissionStore` in the website):
      - `Authorization: Bearer <FORMS_WEBHOOK_TOKEN>` (constant-time comparison)
      - multipart with a `record` JSON part (`id`, `kind`, `receivedAt`, `ipHash`, `fields`, optional `upload`)
        and a `file` part for applications
      - every submission is stored once and e-mailed to the team; the résumé is attached.
    Retries are idempotent on `record.id`.
    """

    authentication_classes = (PassThroughAuthentication,)
    permission_classes = (AllowAny,)
    throttle_scope = "webhook"

    @staticmethod
    def _authorize(request) -> None:
        expected = settings.FORMS_WEBHOOK_TOKEN or ""
        if not expected:
            raise ValidationError(
                {"detail": ["The forms webhook is not configured on the server."]}, code="webhook_not_configured"
            )
        provided = request.headers.get("Authorization", "")
        provided = provided[7:].strip() if provided.lower().startswith("bearer ") else ""
        if not provided or not secrets.compare_digest(provided.encode("utf-8"), expected.encode("utf-8")):
            raise AuthenticationFailed("Invalid webhook credentials.", code="invalid_webhook_token")

    def get(self, request):
        """Connectivity check for the website deployment."""
        self._authorize(request)
        return Response({"status": "ok", "service": "noventra-forms"})

    def post(self, request):
        self._authorize(request)
        record, uploaded = self._parse(request)
        serializer = WebhookRecordSerializer(data=record)
        serializer.is_valid(raise_exception=True)
        validated = serializer.validated_data

        validated_upload = None
        if uploaded is not None:
            validated_upload = validate_upload(
                uploaded, max_bytes=settings.MAX_UPLOAD_BYTES, allowed_extensions=settings.ALLOWED_UPLOAD_EXTENSIONS
            )
        elif validated.get("upload"):
            raise ValidationError({"file": ["The record declares an upload but no file was attached."]})

        submission, created = services.receive_submission(record=validated, validated_upload=validated_upload)
        headers = {} if created else {"Idempotency-Replayed": "true"}
        return Response(
            {
                "id": submission.pk,
                "reference": submission.reference,
                "external_id": submission.reference,  # kept for the previous API's shape
                "kind": submission.kind,
                "status": "received",
                "emailed": submission.emailed_at is not None,
                "resume_status": "attached" if submission.file else "missing",
            },
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
            headers=headers,
        )

    @staticmethod
    def _parse(request):
        raw = request.data.get("record")
        if raw is None:
            raise ValidationError({"record": ["Missing 'record' part."]})
        if isinstance(raw, str):
            try:
                record = json.loads(raw)
            except ValueError as exc:
                raise ValidationError({"record": ["The record part is not valid JSON."]}) from exc
        else:
            record = raw
        if not isinstance(record, dict):
            raise ValidationError({"record": ["The record must be a JSON object."]})
        uploaded = request.FILES.get("file")
        if uploaded is None and record.get("upload"):
            # validated later with a clearer message once the record itself is valid
            return record, None
        return record, uploaded


class LivenessView(APIView):
    """Process is up. No dependency checks, so orchestrators never restart a healthy pod."""

    permission_classes = (AllowAny,)
    throttle_classes = ()

    def get(self, request):
        return Response(
            {"status": "ok", "service": "noventra-forms", "version": settings.APP_VERSION, "time": timezone.now()}
        )


class ReadinessView(APIView):
    """Database reachable and migrations applied. 503 when not ready to serve."""

    permission_classes = (AllowAny,)
    throttle_classes = ()

    def get(self, request):
        checks = {}
        healthy = True
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                cursor.fetchone()
            checks["database"] = {"status": "ok"}
        except Exception as exc:  # pragma: no cover - depends on infrastructure state
            checks["database"] = {"status": "error", "error": type(exc).__name__}
            healthy = False
        try:
            from django.db.migrations.executor import MigrationExecutor

            executor = MigrationExecutor(connection)
            pending = len(executor.migration_plan(executor.loader.graph.leaf_nodes()))
            checks["migrations"] = {"status": "ok" if pending == 0 else "pending", "pending": pending}
        except Exception as exc:  # pragma: no cover
            checks["migrations"] = {"status": "error", "error": type(exc).__name__}
            pending = 1
        healthy = healthy and pending == 0
        checks["email"] = {"status": "ok" if settings.SUBMISSIONS_EMAIL else "not_configured"}
        body = {
            "status": "ok" if healthy else "degraded",
            "service": "noventra-forms",
            "version": settings.APP_VERSION,
            "checks": checks,
            "time": timezone.now(),
        }
        return Response(body, status=status.HTTP_200_OK if healthy else status.HTTP_503_SERVICE_UNAVAILABLE)


def json_error_view(status_code: int, code: str, message: str):
    """Plain Django view returning the API error envelope (for URLs outside DRF)."""

    def view(request, exception=None):
        return JsonResponse(
            {"type": "error", "code": code, "message": message, "request_id": get_request_id()}, status=status_code
        )

    return view


json_404 = json_error_view(status.HTTP_404_NOT_FOUND, "not_found", "Not found.")
json_500 = json_error_view(status.HTTP_500_INTERNAL_SERVER_ERROR, "server_error", "An unexpected error occurred.")
