#!/usr/bin/env bash
# Apply migrations, then start the API.
set -euo pipefail

python manage.py migrate --noinput
python manage.py collectstatic --noinput >/dev/null 2>&1 || true

exec gunicorn config.wsgi:application \
  --bind 0.0.0.0:8000 \
  --workers "${WEB_CONCURRENCY:-2}" \
  --threads "${WEB_THREADS:-4}" \
  --timeout "${GUNICORN_TIMEOUT:-60}" \
  --graceful-timeout 30 \
  --access-logfile - \
  --error-logfile -
