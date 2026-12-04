from .models import Lead

class LeadService:
    @staticmethod
    def create(clinic, **kwargs):
        return Lead.objects.create(clinic=clinic, **kwargs)
