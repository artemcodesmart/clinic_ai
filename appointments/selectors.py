from django.utils import timezone
from appointments.models import DoctorWorkingHours


class PatientSelector:

    @staticmethod
    def get_appointments(lead):
        return lead.appointments.select_related(
            "doctor",
            "clinic",
        ).order_by("-scheduled_at")

    @staticmethod
    def get_upcoming_appointments(lead):
        return PatientSelector.get_appointments(lead).filter(
            scheduled_at__gte=timezone.now(),
            status__in=["pending", "confirmed"],
        )

    @staticmethod
    def get_appointment_history(lead):
        return PatientSelector.get_appointments(lead).filter(
            scheduled_at__lt=timezone.now(),
        )

    @staticmethod
    def get_cancelled_appointments(lead):
        return PatientSelector.get_appointments(lead).filter(
            status="cancelled",
        ).order_by("-scheduled_at")





from appointments.models import DoctorWorkingHours


def get_doctor_working_hours(doctor):
    existing = {
        item.weekday: item
        for item in doctor.working_hours.all()
    }

    result = []

    for weekday in range(7):
        item = existing.get(weekday)

        if item:
            result.append(item)
        else:
            result.append({
                "weekday": weekday,
                "start_time": None,
                "end_time": None,
                "is_day_off": True,
            })

    return result