from django.contrib import admin
from .models import Appointment
from .models import Doctor, DoctorWorkingHours
@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = (
        "lead",
        "doctor",
        "scheduled_at",
        "status",

    )
    list_filter = ("status",)
# Register your models here.



@admin.register(DoctorWorkingHours)
class DoctorWorkingHoursAdmin(admin.ModelAdmin):
    list_display = (
        "doctor",
        "weekday",
        "start_time",
        "end_time",
        "is_day_off",
    )

    list_filter = ("weekday", "is_day_off", "doctor__clinic")

    ordering = ("doctor", "weekday")


@admin.register(Doctor)
class DoctorAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "specialty",
        "clinic",
        "is_active",
    )
    list_filter = ("clinic", "is_active", "specialty")
    search_fields = ("name", "specialty")