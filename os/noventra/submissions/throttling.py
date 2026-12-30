"""Rate limiting for the webhook (per client IP, in-memory)."""

import hashlib

from rest_framework.throttling import SimpleRateThrottle

from noventra.submissions.middleware import client_ip_of


class WebhookRateThrottle(SimpleRateThrottle):
    """The website already limits each visitor; this caps the total per source address."""

    scope = "webhook"

    def get_cache_key(self, request, view):
        if not request.path.startswith("/api/v1/integrations/"):
            return None  # health checks are never throttled
        return hashlib.sha256(f"webhook\x1f{client_ip_of(request)}".encode()).hexdigest()
