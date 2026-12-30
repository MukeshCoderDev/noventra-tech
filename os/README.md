# Noventra website backend

A very small Django service with **one job**: when someone submits a form on the
website, it stores the submission and **e-mails it to the team** — a job application
arrives with the candidate's résumé (PDF / DOC / DOCX) attached, and *Reply* goes
straight to the candidate.

```
Python 3.12 · Django 6 · Django REST Framework · SQLite · e-mail (SMTP)
```

There is nothing else in here on purpose: no AI, no document pipeline, no user
accounts beyond a staff login for the admin page. When an engineer joins, this is a
clean, conventional Django project to build on.

## How it works

```
Browser ──▶ noventra.com (Next.js) ──▶ server action validates, rate-limits
                                           │
                                           ▼  POST /api/v1/integrations/forms/   (Bearer token)
                                     ┌────────────── this service ──────────────┐
                                     │ 1. check the token                        │
                                     │ 2. re-validate the record and the file    │
                                     │ 3. store it once (idempotent on the id)   │
                                     │ 4. e-mail the team, résumé attached       │
                                     └───────────────────────────────────────────┘
```

The website's code is unchanged — it already posts to this exact endpoint.

| Endpoint | Purpose |
| --- | --- |
| `POST /api/v1/integrations/forms/` | receives submissions from the website |
| `GET /api/v1/health/live/` · `/ready/` | health checks for the hosting platform |
| `/admin/` | staff page listing every submission, with résumé download |

If the e-mail cannot be sent (SMTP down), the service answers `503`; the website
retries with the same reference and the e-mail is then sent exactly once. Nothing is
ever lost: every submission is written to disk before the e-mail is attempted.

## Run it locally in two minutes

```bash
cd os
python3.12 -m venv .venv && .venv/bin/pip install -e ".[dev]"
cp .env.example .env          # then set SECRET_KEY and FORMS_WEBHOOK_TOKEN (see below)
.venv/bin/python manage.py migrate
.venv/bin/python manage.py runserver
```

In local development e-mails are **printed to the terminal** instead of sent. The
database is a single SQLite file in `DATA_DIR` (default `.data/`), together with the
uploaded résumés. No other services needed.

## Run it with Docker

```bash
cd os
cp .env.example .env          # fill in the REQUIRED values
docker compose up --build                       # API on http://localhost:8000
docker compose --profile site up --build        # … plus the website on http://localhost:3000
```

Two containers only (`api`, and `site` if you want it). No database server, no queue,
no workers. Back up the `data` volume and you have everything.

## The settings that matter (`.env`)

| Variable | What it is |
| --- | --- |
| `SECRET_KEY` | Any long random string (≥ 32 chars). Used to sign things internally. |
| `FORMS_WEBHOOK_TOKEN` | The shared secret the website sends; **must equal** `FORMS_WEBHOOK_TOKEN` in `web/.env.local`. |
| `SUBMISSIONS_EMAIL` | **Your inbox.** Every submission is e-mailed here. |
| `EMAIL_HOST` · `EMAIL_PORT` · `EMAIL_HOST_USER` · `EMAIL_HOST_PASSWORD` · `EMAIL_USE_TLS` | Your SMTP server (the settings your e-mail provider gives you — e.g. Google Workspace, Microsoft 365, Amazon SES, Resend). |
| `DEFAULT_FROM_EMAIL` | The sender address. Most providers only allow an address on your own domain. |
| `ALLOWED_HOSTS` | The domain(s) the API is served from. |
| `DATA_DIR` | Where the SQLite database and résumés are stored. Put it on a volume in production. |
| `DATABASE_URL` | Optional. `postgres://…` to use a managed Postgres instead of SQLite. |

Production (`config.settings.prod`) refuses to start unless `SECRET_KEY`,
`ALLOWED_HOSTS`, `FORMS_WEBHOOK_TOKEN`, `SUBMISSIONS_EMAIL` and `EMAIL_HOST` are set.

## Connect the website

In `web/.env.local`:

```
FORMS_WEBHOOK_URL=https://<your-api-domain>/api/v1/integrations/forms/
FORMS_WEBHOOK_TOKEN=<same value as the backend's FORMS_WEBHOOK_TOKEN>
IP_HASH_SALT=<any random string of 16+ characters>
```

Then check both sides:

```bash
# backend: does e-mail actually go out?
.venv/bin/python manage.py send_test_email you@noventra.com
# website → backend: is the token right?
curl -H "Authorization: Bearer $FORMS_WEBHOOK_TOKEN" https://<your-api-domain>/api/v1/integrations/forms/
```

Submit a test application on the careers page; the e-mail should arrive within seconds.

## The admin page (safety net)

Every submission is kept, so nothing depends on e-mail alone. Create a login and
open `/admin/`:

```bash
.venv/bin/python manage.py createsuperuser
```

You can search by name or e-mail, filter by kind and date, and download any résumé.

## Deploying (Google Cloud Run example)

| Setting | Value |
| --- | --- |
| Image | build `docker/Dockerfile` |
| Port | `8000` |
| Env | everything from `.env.example` marked REQUIRED, via Secret Manager |
| Volume | mount a Cloud Storage volume (or a persistent disk) at `/app/.data` |
| Proxy | `TRUST_PROXY_FOR_CLIENT_IP=true`, `TRUSTED_PROXY_HOPS=1` behind the load balancer |

Without a persistent volume, the database and files are wiped on every redeploy — the
e-mails still go out, but the admin history is lost and a retry after a restart could
re-send one e-mail. Use a volume, or set `DATABASE_URL` to Cloud SQL and keep files
attached to the e-mail as the record of truth.

## Project layout

```
os/
├── config/settings/        base · dev · test · prod
├── noventra/submissions/   the one app:
│   ├── views.py            the webhook + health checks
│   ├── serializers.py      the record contract (what the website may send)
│   ├── uploads.py          résumé checks: size, extension, real file type
│   ├── services.py         store once, then e-mail
│   ├── email.py            the e-mail the team receives
│   ├── admin.py            the staff page
│   └── management/commands/send_test_email.py
└── tests/                  27 tests: contract, files, idempotency, e-mail, settings
```

## Checks

```bash
.venv/bin/python -m pytest tests
.venv/bin/ruff check noventra config tests && .venv/bin/ruff format --check noventra config tests
```

Both run in CI (`.github/workflows/ci.yml`).
