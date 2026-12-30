"""`manage.py send_test_email <address>` — verify the SMTP settings end to end."""

from django.conf import settings
from django.core.mail import EmailMessage, mailers
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    help = "Send a test e-mail through the configured backend to confirm delivery works."

    def add_arguments(self, parser):
        parser.add_argument("address", help="Recipient for the test e-mail (defaults to SUBMISSIONS_EMAIL)", nargs="?")

    def handle(self, *args, **options):
        to = options.get("address") or settings.SUBMISSIONS_EMAIL
        if not to:
            raise CommandError("No address given and SUBMISSIONS_EMAIL is not set.")
        host = settings.MAILERS["default"].get("OPTIONS", {}).get("host")
        message = EmailMessage(
            subject="Noventra website — test e-mail",
            body=(
                "If you can read this, the website's notification e-mail works.\n\n"
                f"Backend: {settings.MAILERS['default']['BACKEND']}\n"
                f"Host: {host or '(none — console/locmem backend)'}\n"
                f"From: {settings.DEFAULT_FROM_EMAIL}\n"
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[to],
        )
        try:
            mailers.default.send_messages([message])
        except Exception as exc:  # noqa: BLE001 - surface every delivery problem to the operator
            raise CommandError(f"Sending failed: {exc}") from exc
        self.stdout.write(self.style.SUCCESS(f"Test e-mail sent to {to}."))
