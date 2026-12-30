# syntax=docker/dockerfile:1.7
# Noventra website backend — résumé/form submissions → team e-mail (multi-stage, non-root).
ARG PYTHON_VERSION=3.12

FROM python:${PYTHON_VERSION}-slim AS builder
ENV PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1
WORKDIR /build
COPY pyproject.toml ./
COPY noventra ./noventra
COPY config ./config
COPY manage.py ./
RUN python -m venv /opt/venv && /opt/venv/bin/pip install --upgrade pip && /opt/venv/bin/pip install ".[postgres]"

FROM python:${PYTHON_VERSION}-slim AS runtime
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PATH="/opt/venv/bin:$PATH" \
    DJANGO_SETTINGS_MODULE=config.settings.prod \
    DATA_DIR=/app/.data
RUN apt-get update && apt-get install -y --no-install-recommends curl tini && rm -rf /var/lib/apt/lists/* \
    && useradd --create-home --uid 10001 noventra
COPY --from=builder /opt/venv /opt/venv
WORKDIR /app
COPY --chown=noventra:noventra pyproject.toml manage.py ./
COPY --chown=noventra:noventra noventra ./noventra
COPY --chown=noventra:noventra config ./config
COPY --chown=noventra:noventra docker/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh && mkdir -p /app/.data && chown -R noventra:noventra /app
USER noventra
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD curl -fsS http://127.0.0.1:8000/api/v1/health/ready/ || exit 1
ENTRYPOINT ["tini", "--", "/entrypoint.sh"]
