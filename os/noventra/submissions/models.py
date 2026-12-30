"""Website form submissions. One row per submission; résumés are stored privately on disk."""

from django.db import models


def upload_path(instance, filename: str) -> str:
    """Résumés live at `<kind>s/<reference>.<ext>` — never under a visitor-chosen name."""
    extension = filename.rsplit(".", 1)[-1].lower() if "." in filename else "bin"
    return f"{instance.kind}s/{instance.reference}.{extension}"


class Submission(models.Model):
    """A validated submission from the website, e-mailed to the team on arrival."""

    class Kind(models.TextChoices):
        CONTACT = "contact", "Contact enquiry"
        NETWORK = "network", "Expert network"
        APPLICATION = "application", "Careers application"

    reference = models.CharField(
        max_length=64, unique=True, help_text="The website's reference, e.g. APPLICATION-20261230-ABCD1234"
    )
    kind = models.CharField(max_length=16, choices=Kind.choices)
    received_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)
    ip_hash = models.CharField(max_length=64, blank=True)

    # Shared identity
    full_name = models.CharField(max_length=160)
    email = models.EmailField(max_length=254)
    phone = models.CharField(max_length=40, blank=True)
    country = models.CharField(max_length=80, blank=True)
    timezone = models.CharField(max_length=64, blank=True)
    # Contact enquiry
    company = models.CharField(max_length=120, blank=True)
    topic = models.CharField(max_length=16, blank=True)
    service = models.CharField(max_length=60, blank=True)
    goals = models.TextField(blank=True)
    # Expert network
    expertise = models.CharField(max_length=40, blank=True)
    languages = models.CharField(max_length=120, blank=True)
    experience = models.TextField(blank=True)
    # Application
    role = models.CharField(max_length=60, blank=True)
    profile_url = models.URLField(max_length=500, blank=True)
    cover_note = models.TextField(blank=True)
    consent_at = models.DateTimeField(null=True, blank=True)

    file = models.FileField(upload_to=upload_path, blank=True, max_length=255)
    original_filename = models.CharField(max_length=200, blank=True)

    # Delivery bookkeeping: when the team was e-mailed, or why that failed.
    emailed_at = models.DateTimeField(null=True, blank=True)
    email_error = models.TextField(blank=True)

    class Meta:
        ordering = ("-received_at",)
        indexes = [models.Index(fields=["kind", "received_at"])]

    def __str__(self) -> str:
        return f"{self.get_kind_display()}: {self.full_name} ({self.reference})"
