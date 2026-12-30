# Noventra Platform

The complete platform of Noventra Technologies: the public **website** (Next.js) and a
small **backend** (Django) that receives the website's form submissions and e-mails them
to the team.

```
noventra-platform/
├── web/     Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 — the marketing site and careers centre
├── os/      Python 3.12 · Django 6 · DRF · SQLite — résumé / form submissions → e-mail
└── brand/   Logo files: the N mark (SVG) and the full lockup in the site's colours
```

## How the two halves connect

The website's three forms (contact enquiry, expert-network application, job application)
post to a server action. The action validates, rate-limits and then delivers the
submission to the backend's webhook:

```
Browser ──POST server action──▶ web (Next.js)
                                  │  honeypot → rate limit → zod validation → upload checks
                                  │  salted IP hash, stable reference  KIND-YYYYMMDD-XXXXXXXX
                                  ▼
                       POST /api/v1/integrations/forms/        (multipart: record JSON + file)
                                  │  Authorization: Bearer <FORMS_WEBHOOK_TOKEN>
                                  ▼
                                os (Django)
                                  │  check token → re-validate → store once → e-mail the team
                                  │  idempotent on record.id; the résumé is attached
                                  ▼
                             your inbox  (team@noventra.com)
```

The website needs **no code changes** for this — it already posts to that endpoint. The
contract is enforced on both sides: the website's `tests/forms.test.ts` mirrors the
backend's `tests/test_webhook.py`.

## Run everything locally (Docker Compose)

```bash
cd os
cp .env.example .env
# Edit .env — at minimum:
#   SECRET_KEY (≥ 32 chars)   FORMS_WEBHOOK_TOKEN (≥ 32 chars)
#   SUBMISSIONS_EMAIL (your inbox)   EMAIL_HOST (your SMTP server)
#   IP_HASH_SALT (≥ 16 chars)   SITE_URL (canonical website address)
docker compose --profile site up --build
```

| Service | Address | Notes |
| --- | --- | --- |
| Website | http://localhost:3000 | Health: `/api/health` |
| API | http://localhost:8000/api/v1/ | Health: `/api/v1/health/ready/` |
| Admin | http://localhost:8000/admin/ | Every submission the site has sent (`manage.py createsuperuser`) |

Without the `site` profile the backend runs on its own (`docker compose up --build`); the
website then keeps submissions in its local file store (`web/.data`).

## Develop each half on its own

### Website — `web/`

```bash
cd web
npm ci
cp .env.example .env.local            # optional: webhook delivery to a local API
npm run dev                           # http://localhost:3000
npm run check                         # typecheck + lint + tests
NEXT_PUBLIC_SITE_URL=https://noventra.com npm run build   # the URL is required for a production build
```

### Backend — `os/`

```bash
cd os
python3.12 -m venv .venv && .venv/bin/pip install -e ".[dev]"
.venv/bin/python manage.py migrate && .venv/bin/python manage.py runserver
.venv/bin/python -m pytest tests
.venv/bin/ruff check noventra config tests && .venv/bin/ruff format --check noventra config tests
```

Full, plain-language instructions (settings, SMTP, the admin page, deploying):
[`os/README.md`](os/README.md).

## Configuration the two halves share

| Variable | Website | Backend | Purpose |
| --- | --- | --- | --- |
| `FORMS_WEBHOOK_TOKEN` | `FORMS_WEBHOOK_TOKEN` | `FORMS_WEBHOOK_TOKEN` | Bearer secret for the webhook; same value on both sides (≥ 32 chars in production). |
| `IP_HASH_SALT` | `IP_HASH_SALT` | — | Salt for the hashed IP sent with each submission. Required when the webhook is used. |
| Proxy hops | `TRUSTED_PROXY_HOPS` (compose: `SITE_TRUSTED_PROXY_HOPS`) | `TRUSTED_PROXY_HOPS` + `TRUST_PROXY_FOR_CLIENT_IP` | How many proxies in front append a trustworthy `X-Forwarded-For`. |
| `SITE_URL` / `NEXT_PUBLIC_SITE_URL` | build argument | — | Canonical public address of the website. |

## The backend, in one paragraph

The backend deliberately does **one thing**: a candidate uploads a résumé (PDF, DOC or
DOCX), and the team gets an e-mail with the résumé attached and *Reply* pointing at the
candidate. Every submission is stored (SQLite + files on disk) so nothing is lost if
e-mail is down; a retry sends it exactly once. There is a staff admin page as a safety
net. That is all — when an engineer joins, `os/` is a clean, conventional Django project
to build the rest on.

## Brand

The site palette is "paper & ink" with an oxblood accent (`web/app/globals.css`). The
logo files in `brand/` use that palette:

| File | Use |
| --- | --- |
| `brand/n-mark.svg` | The vector N (lit face `var(--accent)`, shadow face `currentColor`); the header, footer and mobile menu use it inline (`components/layout/Logo.tsx`). |
| `brand/noventra-logo-ink.png` | The full lockup (N + globe + wordmark) recoloured for dark surfaces. |
| `web/app/icon.svg`, `icon-*.png`, `apple-icon.png` | Favicon and app icons, rendered from the N. |
| `web/app/opengraph-image.tsx` | Social-share card. |
