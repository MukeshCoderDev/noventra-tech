"""
WSGI entry point: `gunicorn config.wsgi:application`.

Server entry modules default to the production settings on purpose: a process started
without an explicit DJANGO_SETTINGS_MODULE must never come up in DEBUG mode.
`manage.py` keeps the development default for local commands.
"""

import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.prod")

application = get_wsgi_application()
