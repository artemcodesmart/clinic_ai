from django.urls import path
from appointments.views import AppointmentListCreateAPIView,AppointmentStatusUpdateAPIView,\
    DoctorListAPIView,AppointmentEditAPIView,PatientDashboardAPIView,PatientAvailableSlotsAPIView,PatientBookAppointmentAPIView,DoctorWorkingHoursAPIView

urlpatterns = [
    path("", AppointmentListCreateAPIView.as_view(), name="appointment-list-create"),
    path("<uuid:pk>/status/",AppointmentStatusUpdateAPIView.as_view(), name="appointment-status-update",),
    path("doctors/",DoctorListAPIView.as_view(),name="doctor-list",),
    path("<uuid:pk>/edit/",AppointmentEditAPIView.as_view(),name="appointment-edit",),
    path("patient/dashboard/",PatientDashboardAPIView.as_view(), name="patient-dashboard"),
    path("patient/available-slots/",PatientAvailableSlotsAPIView.as_view(),name="patient-available-slots",),
    path("patient/book/",PatientBookAppointmentAPIView.as_view(),name="patient-book-appointment",),
    path(
        "doctors/<uuid:doctor_id>/working-hours/",
        DoctorWorkingHoursAPIView.as_view(),
        name="doctor-working-hours",
    ),




]
