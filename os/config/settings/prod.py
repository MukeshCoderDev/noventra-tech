"""
Production settings: secure defaults and start-up validation.

Every value that must come from the environment is checked here, so a
misconfigured deployment refuses to start instead of silently losing
applications.
"""

import os

from .base import *  # noqa: F401,F403
from .base import env

DEBUG = False


def _require(name: str, minimum: int = 1) -> str:
    value = os.environ.get(name, "")
    if len(value) < minimum:
        raise RuntimeError(
            f"Missing required environment variable {name}" + (f" (min {minimum} chars)" if minimum > 1 else "")
        )
    return value


SECRET_KEY = _require("SECRET_KEY", 32)
ALLOWED_HOSTS = env("ALLOWED_HOSTS")
if not ALLOWED_HOSTS:
    raise RuntimeError("ALLOWED_HOSTS must be set in production")
FORMS_WEBHOOK_TOKEN = _require("FORMS_WEBHOOK_TOKEN", 32)
SUBMISSIONS_EMAIL = _require("SUBMISSIONS_EMAIL")

# E-mail is the whole point of this service: production always sends through SMTP.
SMTP = "django.core.mail.backends.smtp.EmailBackend"
if MAIL_BACKEND != SMTP:
    raise RuntimeError(f"EMAIL_BACKEND must be {SMTP} in production")
MAIL_OPTIONS["host"] = _require("EMAIL_HOST")
MAILERS = {"default": {"BACKEND": SMTP, "OPTIONS": MAIL_OPTIONS}}

# TLS is terminated by the proxy; cookies must only travel over HTTPS.
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_SSL_REDIRECT = True
SECURE_HSTS_SECONDS = env("SECURE_HSTS_SECONDS", default=63072000)
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
# Behind a load balancer / CDN: read the client IP from X-Forwarded-For.
TRUST_PROXY_FOR_CLIENT_IP = True
