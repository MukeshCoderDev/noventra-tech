"""Staff-only view of everything the website has sent, with résumé download."""

from django.contrib import admin
from django.http import FileResponse, Http404
from django.urls import path, reverse
from django.utils.html import format_html

from noventra.submissions.models import Submission


@admin.register(Submission)
class SubmissionAdmin(admin.ModelAdmin):
    list_display = ("received_at", "kind", "full_name", "email", "detail", "resume", "emailed_at")
    list_filter = ("kind", "emailed_at")
    search_fields = ("full_name", "email", "reference", "company", "role", "topic")
    date_hierarchy = "received_at"
    readonly_fields = [f.name for f in Submission._meta.fields if f.name != "file"] + ["resume_link"]
    list_per_page = 50

    @admin.display(description="Detail")
    def detail(self, obj: Submission) -> str:
        return obj.role or obj.topic or obj.expertise or ""

    @admin.display(description="Résumé")
    def resume(self, obj: Submission) -> str:
        return obj.original_filename or "—"

    @admin.display(description="Résumé file")
    def resume_link(self, obj: Submission):
        if not obj.file:
            return "—"
        return format_html(
            '<a href="{}">Download {}</a>', reverse("admin:submissions_resume", args=[obj.pk]), obj.original_filename
        )

    # Submissions arrive from the website only; staff read them.
    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return request.user.is_staff  # read-only access to the detail page

    def has_delete_permission(self, request, obj=None):
        return request.user.is_staff

    def save_model(self, request, obj, form, change):
        pass  # every field is read-only

    def get_urls(self):
        urls = super().get_urls()
        custom = [path("<int:pk>/resume/", self.admin_site.admin_view(self.download_resume), name="submissions_resume")]
        return custom + urls

    def download_resume(self, request, pk):
        submission = Submission.objects.filter(pk=pk).first()
        if submission is None or not submission.file:
            raise Http404
        return FileResponse(
            submission.file.open("rb"), as_attachment=True, filename=submission.original_filename or "resume"
        )
