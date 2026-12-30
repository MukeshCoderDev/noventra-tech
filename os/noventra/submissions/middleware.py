"""
Request-scoped context: a request id for logs and the client IP behind proxies.

Values live in context variables so views and services can reach them without
threading the request object through every layer.
"""

import ipaddress
import logging
import time
import uuid
from contextvars import ContextVar

from django.conf import settings
from django.http import HttpRequest, HttpResponse

_REQUEST_ID_HEADER = "X-Request-ID"
_MAX_HEADER_LENGTH = 64
logger = logging.getLogger("noventra.http")

request_id_var: ContextVar[str] = ContextVar("noventra_request_id", default="")


def new_request_id() -> str:
    return uuid.uuid4().hex


def get_request_id() -> str:
    return request_id_var.get()


def _clean_request_id(value: str | None) -> str | None:
    """Accept only opaque, printable ids from the edge so logs stay clean."""
    if not value:
        return None
    value = value.strip()
    if not value or len(value) > _MAX_HEADER_LENGTH:
        return None
    if not all(ch.isalnum() or ch in "-_" for ch in value):
        return None
    return value


def _valid_ip(value: str | None) -> str | None:
    if not value:
        return None
    try:
        return str(ipaddress.ip_address(value.strip()))
    except ValueError:
        return None


def client_ip_of(request: HttpRequest) -> str:
    """Client IP, honouring X-Forwarded-For only when a trusted proxy is configured.

    Each trusted proxy *appends* the address it saw, so the trustworthy entry is
    counted from the right: with one trusted hop (load balancer → app) the last
    entry is the one the load balancer recorded. Reading the first entry instead
    would let any client choose its own throttle bucket.
    """
    if settings.TRUST_PROXY_FOR_CLIENT_IP:
        forwarded = request.META.get("HTTP_X_FORWARDED_FOR", "")
        hops = [h.strip() for h in forwarded.split(",") if h.strip()]
        index = len(hops) - settings.TRUSTED_PROXY_HOPS
        if 0 <= index < len(hops):
            return _valid_ip(hops[index]) or ""
    return _valid_ip(request.META.get("REMOTE_ADDR")) or ""


class RequestContextMiddleware:
    """Assigns a request id, logs one line per request, echoes the id back."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request: HttpRequest) -> HttpResponse:
        request_id = _clean_request_id(request.headers.get(_REQUEST_ID_HEADER)) or new_request_id()
        request.request_id = request_id
        token = request_id_var.set(request_id)
        started = time.perf_counter()
        try:
            response = self.get_response(request)
            self._log(request, response.status_code, started)
        except Exception:
            self._log(request, 500, started, failed=True)
            raise
        finally:
            request_id_var.reset(token)
        response.headers[_REQUEST_ID_HEADER] = request_id
        return response

    @staticmethod
    def _log(request: HttpRequest, status_code: int, started: float, *, failed: bool = False) -> None:
        fields = {
            "method": request.method,
            "path": request.path,
            "status_code": status_code,
            "duration_ms": round((time.perf_counter() - started) * 1000, 2),
            "client_ip": client_ip_of(request),
        }
        if failed:
            logger.exception("http.request failed", extra=fields)
        elif request.path.startswith("/api/v1/health/"):
            logger.debug("http.request", extra=fields)  # probes every few seconds
        else:
            logger.info("http.request", extra=fields)
