"""API routes for `/api/v1/`."""

from django.urls import path

from noventra.submissions import views

urlpatterns = [
    path("integrations/forms/", views.FormsWebhookView.as_view(), name="forms-webhook"),
    path("health/live/", views.LivenessView.as_view(), name="health-live"),
    path("health/ready/", views.ReadinessView.as_view(), name="health-ready"),
]
