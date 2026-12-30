"""
Root URL configuration.

The website posts submissions to `/api/v1/integrations/forms/`. Health checks live
under `/api/v1/health/`. Uploaded résumés are never served from a URL: the team
receives them by e-mail, and staff can download them from the admin.
"""

from django.contrib import admin
from django.urls import include, path

handler404 = "noventra.submissions.views.json_404"
handler500 = "noventra.submissions.views.json_500"

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/", include("noventra.api_urls")),
]
