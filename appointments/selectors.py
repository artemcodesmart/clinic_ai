from django.utils import timezone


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