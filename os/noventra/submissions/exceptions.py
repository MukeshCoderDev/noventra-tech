"""
Application exceptions and a consistent JSON error envelope.

Every error response has the same shape::

    {"type": "validation_error", "code": "...", "message": "...", "detail": {...},
     "request_id": "..."}
"""

from __future__ import annotations

import logging

from django.core.exceptions import ValidationError as DjangoValidationError
from django.http import Http404
from rest_framework import exceptions, status
from rest_framework.response import Response
from rest_framework.views import exception_handler as drf_exception_handler

from noventra.submissions.middleware import get_request_id

logger = logging.getLogger("noventra.errors")


class ApplicationError(Exception):
    status_code = status.HTTP_400_BAD_REQUEST
    code = "application_error"
    title = "The request could not be processed."

    def __init__(
        self, detail=None, *, code: str | None = None, status_code: int | None = None, title: str | None = None
    ):
        super().__init__(detail)
        self.detail = detail
        if code is not None:
            self.code = code
        if status_code is not None:
            self.status_code = status_code
        if title is not None:
            self.title = title


class ValidationError(ApplicationError):
    code = "validation_error"
    title = "Invalid input."


class PayloadTooLargeError(ApplicationError):
    status_code = status.HTTP_413_REQUEST_ENTITY_TOO_LARGE
    code = "payload_too_large"
    title = "The uploaded file is too large."


class UnsupportedFileTypeError(ApplicationError):
    status_code = status.HTTP_415_UNSUPPORTED_MEDIA_TYPE
    code = "unsupported_file_type"
    title = "The file type is not supported."


class EmailDeliveryError(ApplicationError):
    """The submission is stored but the notification e-mail could not be sent."""

    status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    code = "email_delivery_failed"
    title = "The submission was received but the notification e-mail could not be sent."


_STATUS_TYPES = {
    status.HTTP_400_BAD_REQUEST: "validation_error",
    status.HTTP_401_UNAUTHORIZED: "not_authenticated",
    status.HTTP_403_FORBIDDEN: "permission_denied",
    status.HTTP_404_NOT_FOUND: "not_found",
    status.HTTP_405_METHOD_NOT_ALLOWED: "method_not_allowed",
    status.HTTP_413_REQUEST_ENTITY_TOO_LARGE: "payload_too_large",
    status.HTTP_415_UNSUPPORTED_MEDIA_TYPE: "unsupported_media_type",
    status.HTTP_429_TOO_MANY_REQUESTS: "rate_limited",
    status.HTTP_500_INTERNAL_SERVER_ERROR: "server_error",
    status.HTTP_503_SERVICE_UNAVAILABLE: "service_unavailable",
}
_EXCEPTION_CODES = {
    exceptions.NotAuthenticated: "not_authenticated",
    exceptions.AuthenticationFailed: "authentication_failed",
    exceptions.PermissionDenied: "permission_denied",
    exceptions.NotFound: "not_found",
    exceptions.MethodNotAllowed: "method_not_allowed",
    exceptions.UnsupportedMediaType: "unsupported_media_type",
    exceptions.Throttled: "rate_limited",
    exceptions.ParseError: "parse_error",
}


def _envelope(status_code: int, *, code: str, message: str, detail=None) -> dict:
    body = {"type": _STATUS_TYPES.get(status_code, "error"), "code": code, "message": message}
    if detail is not None:
        body["detail"] = detail
    body["request_id"] = get_request_id()
    return body


def _first_message(detail) -> str:
    if isinstance(detail, dict):
        first = next(iter(detail.values()), None) if detail else None
        if isinstance(first, (list, tuple)):
            return str(first[0]) if first else "Invalid input."
        return str(first) if first else "Invalid input."
    if isinstance(detail, (list, tuple)):
        return str(detail[0]) if detail else "Invalid input."
    return str(detail) if detail else "Invalid input."


def error_response(status_code: int, *, code: str, message: str, detail=None) -> Response:
    return Response(_envelope(status_code, code=code, message=message, detail=detail), status=status_code)


def exception_handler(exc, context):
    if isinstance(exc, ApplicationError):
        detail = exc.detail
        message = exc.title
        if isinstance(detail, str):
            message, detail = detail, None
        elif isinstance(detail, dict) and detail:
            message = _first_message(detail)
        response = error_response(exc.status_code, code=exc.code, message=message, detail=detail)
        if exc.status_code == status.HTTP_405_METHOD_NOT_ALLOWED:
            response.headers["Allow"] = ", ".join(getattr(context.get("view"), "allowed_methods", []) or [])
        return response

    if isinstance(exc, DjangoValidationError):
        exc = exceptions.ValidationError({"non_field_errors": [str(m) for m in exc.messages]})
    if isinstance(exc, Http404):
        exc = exceptions.NotFound()

    response = drf_exception_handler(exc, context)
    if response is None:
        # Unexpected failure: never leak internals; the request id correlates with the log.
        logger.exception(
            "Unhandled exception in %s", context.get("view").__class__.__name__ if context.get("view") else "request"
        )
        return error_response(
            status.HTTP_500_INTERNAL_SERVER_ERROR, code="server_error", message="An unexpected error occurred."
        )

    if isinstance(exc, exceptions.APIException):
        if isinstance(exc, exceptions.ValidationError):
            code, message = "validation_error", _first_message(exc.detail)
        else:
            code = next((value for cls, value in _EXCEPTION_CODES.items() if isinstance(exc, cls)), "error")
            # a specific code passed to the exception (e.g. `AuthenticationFailed(code=...)`) wins
            detail_code = getattr(exc.detail, "code", None)
            if isinstance(detail_code, str) and detail_code not in {
                "invalid",
                "not_found",
                "permission_denied",
                "method_not_allowed",
                "throttled",
            }:
                code = detail_code
            message = str(exc.detail) if exc.detail else exc.default_detail
        response = error_response(exc.status_code, code=code, message=message, detail=getattr(exc, "detail", None))
        auth_header = getattr(exc, "auth_header", None)
        if auth_header:
            response.headers["WWW-Authenticate"] = auth_header
        wait = getattr(exc, "wait", None)
        if wait:
            response.headers["Retry-After"] = str(int(wait))
    return response
