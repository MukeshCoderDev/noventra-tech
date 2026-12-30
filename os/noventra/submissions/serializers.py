"""Webhook contract validation for the website's `SubmissionRecord`."""

import re

from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.validators import EmailValidator, URLValidator
from django.utils import timezone
from rest_framework import serializers

from noventra.submissions.models import Submission

_EXTERNAL_ID = re.compile(r"^[A-Z]{3,12}-\d{8}-[A-Z0-9]{4,16}$")
_HEX = re.compile(r"^[0-9a-f]{8,64}$")
MAX_FIELDS = 40
MAX_VALUE = 4000

CONTACT_TOPICS = {
    "general": "General enquiry",
    "service": "Discuss a service",
    "partnership": "Partnerships",
    "privacy": "Privacy request",
    "security": "Security report",
    "other": "Something else",
}

REQUIRED_FIELDS = {
    "contact": ("name", "email", "topic", "goals"),
    "network": ("name", "email", "expertise", "experience"),
    "application": ("firstName", "lastName", "email", "country", "role", "coverNote"),
}


class StrictSerializerMixin:
    """Reject unknown fields instead of silently ignoring them."""

    def to_internal_value(self, data):
        if isinstance(data, dict):
            unknown = [key for key in data if key not in self.fields]
            if unknown:
                raise serializers.ValidationError({key: "Unknown field." for key in sorted(unknown)})
        return super().to_internal_value(data)


class WebhookUploadSerializer(serializers.Serializer):
    storedName = serializers.CharField(required=False, allow_blank=True, max_length=255)
    originalName = serializers.CharField(required=False, allow_blank=True, max_length=200)
    size = serializers.IntegerField(min_value=1)
    kind = serializers.CharField(max_length=16)


class WebhookRecordSerializer(StrictSerializerMixin, serializers.Serializer):
    id = serializers.RegexField(_EXTERNAL_ID)
    kind = serializers.ChoiceField(choices=Submission.Kind.choices)
    receivedAt = serializers.DateTimeField()
    ipHash = serializers.RegexField(_HEX)
    fields = serializers.DictField(child=serializers.CharField(max_length=MAX_VALUE, allow_blank=True))
    upload = WebhookUploadSerializer(required=False)

    def validate_fields(self, value):
        if len(value) > MAX_FIELDS:
            raise serializers.ValidationError(f"At most {MAX_FIELDS} fields are accepted.")
        return value

    def validate(self, attrs):
        fields = attrs["fields"]
        missing = [name for name in REQUIRED_FIELDS[attrs["kind"]] if not (fields.get(name) or "").strip()]
        if missing:
            raise serializers.ValidationError({"fields": {name: "This field is required." for name in missing}})
        if fields.get("consent") != "on":
            raise serializers.ValidationError({"fields": {"consent": "The privacy consent must be given."}})
        if attrs["kind"] == "application" and not attrs.get("upload"):
            raise serializers.ValidationError({"upload": "Applications must include a résumé."})
        if attrs["kind"] == "contact" and fields["topic"] not in CONTACT_TOPICS:
            raise serializers.ValidationError({"fields": {"topic": "Unknown topic."}})
        # The website validates these too; the receiver must not trust the sender's clock or validation.
        try:
            if len(fields.get("email", "")) > 254:
                raise DjangoValidationError("too long")
            EmailValidator()(fields.get("email", ""))
        except DjangoValidationError:
            raise serializers.ValidationError({"fields": {"email": "Enter a valid email address."}}) from None
        profile_url = fields.get("profileUrl", "")
        if profile_url:
            try:
                if len(profile_url) > 500:
                    raise DjangoValidationError("too long")
                URLValidator(schemes=["http", "https"])(profile_url)
            except DjangoValidationError:
                raise serializers.ValidationError({"fields": {"profileUrl": "Enter a valid http(s) URL."}}) from None
        now = timezone.now()
        if not (now - timezone.timedelta(days=7)) <= attrs["receivedAt"] <= (now + timezone.timedelta(days=1)):
            raise serializers.ValidationError({"receivedAt": "receivedAt must be close to the server time."})
        return attrs
