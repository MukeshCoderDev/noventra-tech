"""
Base settings for the Noventra backend.

One job: receive the website's form submissions and e-mail them to the team.
Everything comes from the environment (`.env` is read if present); production
settings (`config.settings.prod`) refuse to start without the required values.
"""

from pathlib import Path

import environ

BASE_DIR = Path(__file__).resolve().parents[2]

env = environ.Env(
    DEBUG=(bool, False),
    ALLOWED_HOSTS=(list, []),
    LOG_LEVEL=(str, "INFO"),
    # Where the SQLite database and uploaded résumés live.
    DATA_DIR=(str, str(BASE_DIR / ".data")),
    # `sqlite:///...` by default; set a `postgres://…` URL for a managed database.
    DATABASE_URL=(str, ""),
    MAX_UPLOAD_BYTES=(int, 5 * 1024 * 1024),
    FORMS_WEBHOOK_TOKEN=(str, ""),
    # The inbox that receives every submission.
    SUBMISSIONS_EMAIL=(str, ""),
    # Human-readable labels used in e-mails and the admin.
    TEAM_NAME=(str, "Noventra"),
    EMAIL_BACKEND=(str, "django.core.mail.backends.smtp.EmailBackend"),
    DEFAULT_FROM_EMAIL=(str, "Noventra website <no-reply@noventra.example>"),
    EMAIL_HOST=(str, ""),
    EMAIL_PORT=(int, 587),
    EMAIL_USE_TLS=(bool, True),
    EMAIL_HOST_USER=(str, ""),
    EMAIL_HOST_PASSWORD=(str, ""),
    EMAIL_TIMEOUT=(int, 15),
    SECURE_PROXY_SSL_HEADER=(bool, False),
    TRUST_PROXY_FOR_CLIENT_IP=(bool, False),
    TRUSTED_PROXY_HOPS=(int, 1),
    WEBHOOK_RATE_PER_MINUTE=(int, 120),
    SECURE_HSTS_SECONDS=(int, 0),
)
environ.Env.read_env(BASE_DIR / ".env")

SECRET_KEY = env("SECRET_KEY", default="dev-only-insecure-secret-key-change-me")
DEBUG = env("DEBUG")
ALLOWED_HOSTS = env("ALLOWED_HOSTS")

# ------------------------------------------------------------------ applications
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "noventra.submissions",
]
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    # Request id + client IP first, so every downstream log line is correlated.
    "noventra.submissions.middleware.RequestContextMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"
TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ]
        },
    }
]
WSGI_APPLICATION = "config.wsgi.application"

# ------------------------------------------------------------------ data
DATA_DIR = Path(env("DATA_DIR"))
# SQLite in DATA_DIR by default; set DATABASE_URL=postgres://… for a managed database.
DATABASE_URL = env("DATABASE_URL") or f"sqlite:///{DATA_DIR / 'db.sqlite3'}"
DATABASES = {"default": env.db_url_config(DATABASE_URL)}
if not DATABASES["default"].get("ENGINE") or DATABASES["default"]["ENGINE"] not in {
    "django.db.backends.sqlite3",
    "django.db.backends.postgresql",
}:
    raise RuntimeError(f"DATABASE_URL must start with sqlite:// or postgres:// (got {DATABASE_URL!r})")
if DATABASES["default"]["ENGINE"] == "django.db.backends.sqlite3":
    DATABASES["default"].setdefault("OPTIONS", {})["timeout"] = 20
    Path(DATABASES["default"]["NAME"]).parent.mkdir(parents=True, exist_ok=True)

# Résumés are written to disk next to the database and never served publicly.
MEDIA_ROOT = str(DATA_DIR / "uploads")
MEDIA_URL = "/uploads/"  # not routed: files are private
FILE_UPLOAD_PERMISSIONS = 0o600
FILE_UPLOAD_MAX_MEMORY_SIZE = 1024 * 1024
DATA_UPLOAD_MAX_MEMORY_SIZE = 1024 * 1024
MAX_UPLOAD_BYTES = env("MAX_UPLOAD_BYTES")
ALLOWED_UPLOAD_EXTENSIONS = ("pdf", "docx", "doc")
STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"

# ------------------------------------------------------------------ REST framework
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.AllowAny"],
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
    "DEFAULT_PARSER_CLASSES": ["rest_framework.parsers.MultiPartParser"],
    "DEFAULT_THROTTLE_CLASSES": ["noventra.submissions.throttling.WebhookRateThrottle"],
    "DEFAULT_THROTTLE_RATES": {"webhook": f"{env('WEBHOOK_RATE_PER_MINUTE')}/min"},
    "EXCEPTION_HANDLER": "noventra.submissions.exceptions.exception_handler",
    "TEST_REQUEST_DEFAULT_FORMAT": "multipart",
}
CACHES = {"default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache"}}

# ------------------------------------------------------------------ e-mail
# Django 6.1's mailer configuration (the old EMAIL_* settings are removed in Django 2028).
# The same .env variables still drive it: EMAIL_BACKEND chooses the backend, the
# EMAIL_HOST* variables become its options.
MAIL_BACKEND = env("EMAIL_BACKEND")
MAIL_OPTIONS = {}
if MAIL_BACKEND == "django.core.mail.backends.smtp.EmailBackend":
    MAIL_OPTIONS = {
        "host": env("EMAIL_HOST"),
        "port": env("EMAIL_PORT"),
        "username": env("EMAIL_HOST_USER") or None,
        "password": env("EMAIL_HOST_PASSWORD") or None,
        "use_tls": env("EMAIL_USE_TLS"),
        "timeout": env("EMAIL_TIMEOUT"),
    }
MAILERS = {"default": {"BACKEND": MAIL_BACKEND, "OPTIONS": MAIL_OPTIONS}}
DEFAULT_FROM_EMAIL = env("DEFAULT_FROM_EMAIL")
SUBMISSIONS_EMAIL = env("SUBMISSIONS_EMAIL")
TEAM_NAME = env("TEAM_NAME")

# ------------------------------------------------------------------ website webhook
FORMS_WEBHOOK_TOKEN = env("FORMS_WEBHOOK_TOKEN")

# ------------------------------------------------------------------ security
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https") if env("SECURE_PROXY_SSL_HEADER") else None
SECURE_HSTS_SECONDS = env("SECURE_HSTS_SECONDS")
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = "Lax"
CSRF_COOKIE_HTTPONLY = True
X_FRAME_OPTIONS = "DENY"
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = "strict-origin-when-cross-origin"
SESSION_COOKIE_NAME = "noventra_session"
CSRF_COOKIE_NAME = "noventra_csrf"
TRUST_PROXY_FOR_CLIENT_IP = env("TRUST_PROXY_FOR_CLIENT_IP")
TRUSTED_PROXY_HOPS = env("TRUSTED_PROXY_HOPS")
APP_VERSION = "2.0.0"

# ------------------------------------------------------------------ logging
# One line per request; e-mail failures are logged as errors with the reference.
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "console": {"format": "%(asctime)s %(levelname)-8s %(name)s  %(message)s"},
    },
    "handlers": {"console": {"class": "logging.StreamHandler", "formatter": "console"}},
    "root": {"handlers": ["console"], "level": env("LOG_LEVEL")},
}
