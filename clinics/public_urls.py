from django.urls import path
from clinics.views import (
    ClinicPublicAPIView,
    ClinicListAPIView,
    ClinicPublicDoctorsAPIView,
)

urlpatterns = [
    path("", ClinicListAPIView.as_view(), name="clinic-list"),
    path("<slug:slug>/", ClinicPublicAPIView.as_view(), name="clinic-public"),
    path(
        "<slug:slug>/doctors/",
        ClinicPublicDoctorsAPIView.as_view(),
        name="clinic-public-doctors",
    ),
]