from django.utils import timezone

from rest_framework import serializers
from rest_framework.generics import ListCreateAPIView,UpdateAPIView,ListAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from appointments.services import get_clinic_doctors

from appointments.models import Appointment,Doctor
from appointments.serializers import AppointmentSerializer,AppointmentStatusSerializer,DoctorSerializer,AppointmentEditSerializer
from leads.serializers import LeadSerializer
from leads.models import Lead
from appointments.selectors import PatientSelector
from django.shortcuts import get_object_or_404
class AppointmentListCreateAPIView(ListCreateAPIView):
    serializer_class = AppointmentSerializer
    permission_classes = [IsAuthenticated]


    def get_queryset(self):
        user = self.request.user
        clinic = getattr(user, "clinic", None)

        if clinic:
            return Appointment.objects.filter(
                clinic=clinic
            ).select_related("lead")

        return Appointment.objects.filter(
            lead__user=user
        ).select_related("lead")

    def perform_create(self, serializer):
        user = self.request.user
        clinic = getattr(user, "clinic", None)

        if clinic:
            raise serializers.ValidationError(
                "Clinic administrators cannot create appointments through this endpoint yet."
            )

        try:
            lead = user.lead
        except Exception:
            raise serializers.ValidationError(
                "Your account is not linked to a patient profile."
            )

        scheduled_at = serializer.validated_data["scheduled_at"]

        if scheduled_at <= timezone.now():
            raise serializers.ValidationError(
                {"scheduled_at": "Appointment must be scheduled in the future."}
            )

        serializer.save(
            lead=lead,
            clinic=lead.clinic,
        )

from django.shortcuts import render

class AppointmentStatusUpdateAPIView(UpdateAPIView):
    serializer_class = AppointmentStatusSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ["patch", "options"]

    def get_queryset(self):
        user = self.request.user
        clinic = getattr(user, "clinic", None)

        if not clinic:
            return Appointment.objects.none()

        return Appointment.objects.filter(
            clinic=clinic
        )

    def get_serializer(self, *args, **kwargs):
        kwargs["partial"] = True
        return super().get_serializer(*args, **kwargs)



class DoctorListAPIView(ListAPIView):
    serializer_class = DoctorSerializer
    permission_classes = [IsAuthenticated]

    def list(self, request, *args, **kwargs):
        clinic = getattr(request.user, "clinic", None)

        if not clinic:
            return Response([])

        doctors = get_clinic_doctors(clinic)

        page = self.paginate_queryset(doctors)

        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(doctors, many=True)

        return Response(serializer.data)


class AppointmentEditAPIView(UpdateAPIView):
    serializer_class = AppointmentEditSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ["patch", "options"]

    def get_queryset(self):
        clinic = getattr(self.request.user, "clinic", None)

        if not clinic:
            return Appointment.objects.none()

        return Appointment.objects.filter(clinic=clinic)

    def get_serializer(self, *args, **kwargs):
        kwargs["partial"] = True
        return super().get_serializer(*args, **kwargs)

# Create your views here.


class PatientDashboardAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        lead = get_object_or_404(Lead,user=request.user)

        upcoming = PatientSelector.get_upcoming_appointments(lead)
        history = PatientSelector.get_appointment_history(lead)
        cancelled = PatientSelector.get_cancelled_appointments(lead)

        return Response({
            "patient": LeadSerializer(lead).data,
            "upcoming_appointments": AppointmentSerializer(
                upcoming,
                many=True,
            ).data,
            "appointment_history": AppointmentSerializer(
                history,
                many=True,
            ).data,
            "cancelled_appointments": AppointmentSerializer(
                cancelled,
                many=True,
            ).data,
        })

