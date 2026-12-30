"""Production settings refuse to start without the values the service needs.

Each scenario runs in a fresh interpreter so one test's environment never leaks
into the next.
"""

import json
import subprocess
import sys
from pathlib import Path

import pytest

OS_DIR = Path(__file__).resolve().parents[1]

COMPLETE = {
    "SECRET_KEY": "x" * 40,
    "ALLOWED_HOSTS": "api.example.com",
    "FORMS_WEBHOOK_TOKEN": "t" * 40,
    "SUBMISSIONS_EMAIL": "team@example.com",
    "EMAIL_HOST": "smtp.example.com",
}


def _load(env: dict) -> subprocess.CompletedProcess:
    effective_env = {
        "SECRET_KEY": "",
        "ALLOWED_HOSTS": "",
        "FORMS_WEBHOOK_TOKEN": "",
        "SUBMISSIONS_EMAIL": "",
        "EMAIL_HOST": "",
        "EMAIL_BACKEND": "django.core.mail.backends.smtp.EmailBackend",
        "DATABASE_URL": "",
        **env,
    }
    return subprocess.run(
        [
            sys.executable,
            "-c",
            "import config.settings.prod as p, json;"
            "print(json.dumps({k: str(v) for k, v in p.DATABASES['default'].items()}));"
            "print(int(p.SECURE_SSL_REDIRECT), int(p.SESSION_COOKIE_SECURE), int(p.TRUST_PROXY_FOR_CLIENT_IP))",
        ],
        cwd=OS_DIR,
        env={k: v for k, v in effective_env.items() if v is not None},
        capture_output=True,
        text=True,
        timeout=60,
    )


def test_prod_requires_every_secret():
    steps = [
        ({}, "Missing required environment variable SECRET_KEY"),
        ({"SECRET_KEY": COMPLETE["SECRET_KEY"]}, "ALLOWED_HOSTS must be set in production"),
        ({"SECRET_KEY": COMPLETE["SECRET_KEY"], "ALLOWED_HOSTS": "api.example.com"}, "FORMS_WEBHOOK_TOKEN"),
        (
            {"SECRET_KEY": COMPLETE["SECRET_KEY"], "ALLOWED_HOSTS": "api.example.com", "FORMS_WEBHOOK_TOKEN": "short"},
            "Missing required environment variable FORMS_WEBHOOK_TOKEN",
        ),
        (
            {"SECRET_KEY": COMPLETE["SECRET_KEY"], "ALLOWED_HOSTS": "api.example.com", "FORMS_WEBHOOK_TOKEN": "t" * 40},
            "Missing required environment variable SUBMISSIONS_EMAIL",
        ),
        (
            {
                "SECRET_KEY": COMPLETE["SECRET_KEY"],
                "ALLOWED_HOSTS": "api.example.com",
                "FORMS_WEBHOOK_TOKEN": "t" * 40,
                "SUBMISSIONS_EMAIL": "team@example.com",
            },
            "Missing required environment variable EMAIL_HOST",
        ),
    ]
    for env, message in steps:
        result = _load(env)
        assert result.returncode != 0, env
        assert message in result.stderr, result.stderr


def test_prod_accepts_a_complete_configuration(tmp_path):
    result = _load({**COMPLETE, "DATA_DIR": str(tmp_path)})
    assert result.returncode == 0, result.stderr
    database, flags = result.stdout.strip().splitlines()
    assert json.loads(database)["ENGINE"] == "django.db.backends.sqlite3"
    assert flags == "1 1 1"  # TLS redirect, secure cookies, trusted proxy
    assert (tmp_path / "db.sqlite3").parent == tmp_path


def test_prod_refuses_console_email(tmp_path):
    result = _load(
        {**COMPLETE, "DATA_DIR": str(tmp_path), "EMAIL_BACKEND": "django.core.mail.backends.console.EmailBackend"}
    )
    assert result.returncode != 0 and "EMAIL_BACKEND must be" in result.stderr


def test_unknown_database_url_is_rejected(tmp_path):
    result = _load({**COMPLETE, "DATA_DIR": str(tmp_path), "DATABASE_URL": "file:/somewhere/db.sqlite3"})
    assert result.returncode != 0 and "DATABASE_URL" in result.stderr


def test_postgres_url_is_honoured(tmp_path):
    result = _load({**COMPLETE, "DATA_DIR": str(tmp_path), "DATABASE_URL": "postgres://u:p@db:5432/noventra"})
    assert result.returncode == 0, result.stderr
    assert json.loads(result.stdout.splitlines()[0]) == {
        "NAME": "noventra",
        "USER": "u",
        "PASSWORD": "p",
        "HOST": "db",
        "PORT": "5432",  # stringified by the subprocess dump
        "ENGINE": "django.db.backends.postgresql",
    }


@pytest.mark.parametrize(
    "url,engine,name",
    [
        ("sqlite:///relative/db.sqlite3", "django.db.backends.sqlite3", "relative/db.sqlite3"),
        ("sqlite:////abs/db.sqlite3", "django.db.backends.sqlite3", "/abs/db.sqlite3"),
        ("postgres://u:p@db:5432/noventra", "django.db.backends.postgresql", "noventra"),
    ],
)
def test_database_url_schemes(url, engine, name):
    import environ

    config = environ.Env.db_url_config(url)
    assert config["ENGINE"] == engine and config["NAME"] == name
