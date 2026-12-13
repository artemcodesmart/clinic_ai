from django.utils import timezone

from rest_framework import serializers
from rest_framework.generics import ListCreateAPIView,UpdateAPIView,ListAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from appointments.services import get_clinic_doctors
from datetime import date

from appointments.models import Appointment,Doctor,DoctorWorkingHours
from appointments.serializers import AppointmentSerializer,AppointmentStatusSerializer,DoctorSerializer,AppointmentEditSerializer
from leads.serializers import LeadSerializer
from appointments.serializers import PatientBookingSerializer,DoctorWorkingHoursSerializer
from appointments.services import book_appointment
from leads.models import Lead
from appointments.selectors import PatientSelector
from django.shortcuts import get_object_or_404
from appointments.services import get_available_slots


from appointments.models import DoctorWorkingHours
from appointments.serializers import DoctorWorkingHoursSerializer
from appointments.selectors import get_doctor_working_hours
from appointments.services import save_doctor_working_hours
from django.db import transaction
from rest_framework import status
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
    queryset = Doctor.objects.none()
    serializer_class = DoctorSerializer
    permission_classes = [IsAuthenticated]

    def list(self, request, *args, **kwargs):
        clinic = getattr(request.user, "clinic", None)

        if not clinic:
            lead = getattr(request.user, "lead", None)
            clinic = getattr(lead, "clinic", None)

        doctors = get_clinic_doctors(clinic)

        page = self.paginate_queryset(doctors)

        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(doctors, many=True)

        return Response(serializer.data)

    def post(self, request, *args, **kwargs):
        clinic = getattr(request.user, "clinic", None)

        if not clinic:
            return Response(
                {"detail": "Only clinic administrators can add doctors."},
                status=403,
            )

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(clinic=clinic)

        return Response(serializer.data, status=201)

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



class PatientAvailableSlotsAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        lead = getattr(request.user, "lead", None)

        if not lead:
            return Response(
                {"error": "Пациент не найден."},
                status=404,
            )

        date_value = request.query_params.get("date")
        doctor_id = request.query_params.get("doctor_id")

        if not date_value or not doctor_id:
            return Response(
                {"error": "Укажите врача и дату."},
                status=400,
            )

        try:
            selected_date = date.fromisoformat(date_value)
        except ValueError:
            return Response(
                {"error": "Некорректная дата."},
                status=400,
            )

        slots = get_available_slots(
            clinic=lead.clinic,
            date=selected_date,
        )

        result = [
            slot
            for slot in slots
            if str(slot["doctor_id"]) == str(doctor_id)
        ]

        return Response(result)


class PatientBookAppointmentAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        lead = getattr(request.user, "lead", None)

        if not lead:
            return Response(
                {"success": False, "message": "Пациент не найден."},
                status=404,
            )

        serializer = PatientBookingSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data

        result = book_appointment(
            lead=lead,
            doctor_id=data["doctor_id"],
            appointment_date=data["date"].isoformat(),
            start_time=data["start_time"].strftime("%H:%M"),
            duration_minutes=data["duration_minutes"],
            idempotency_key=data["idempotency_key"],
        )

        if not result.get("success"):
            return Response(result, status=400)

        return Response(result, status=201)




class DoctorWorkingHoursAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get_doctor(self, request, doctor_id):
        clinic = getattr(request.user, "clinic", None)

        if not clinic:
            return None

        return get_object_or_404(
            Doctor,
            id=doctor_id,
            clinic=clinic,
        )

    def get(self, request, doctor_id):
        doctor = self.get_doctor(request, doctor_id)

        if not doctor:
            return Response(
                {"detail": "Only clinic administrators can view this schedule."},
                status=403,
            )

        schedule = get_doctor_working_hours(doctor)

        result = []

        for item in schedule:
            if isinstance(item, dict):
                result.append(item)
            else:
                result.append(
                    DoctorWorkingHoursSerializer(item).data
                )

        return Response(result)

    def put(self, request, doctor_id):
        doctor = self.get_doctor(request, doctor_id)

        if not doctor:
            return Response(
                {"detail": "Only clinic administrators can edit this schedule."},
                status=403,
            )

        serializer = DoctorWorkingHoursSerializer(
            data=request.data,
            many=True,
        )
        serializer.is_valid(raise_exception=True)

        days = serializer.validated_data
        weekdays = [day["weekday"] for day in days]

        if len(days) != 7 or set(weekdays) != set(range(7)):
            return Response(
                {"detail": "Передайте расписание для всех семи дней недели."},
                status=400,
            )

        save_doctor_working_hours(doctor, days)

        return Response(
            {"detail": "Расписание сохранено."},
            status=status.HTTP_200_OK,
        )