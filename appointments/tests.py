
import uuid
from datetime import timedelta, time
from ai.tools.executor import execute_tool

import threading

from django.test import TransactionTestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from django.db import close_old_connections
from django.utils import timezone

from clinics.models import Clinic
from leads.models import Lead
from conversations.models import Conversation

from appointments.models import (
    Appointment,
    Doctor,
    DoctorWorkingHours,
)
from appointments.services import book_appointment


class BookAppointmentIdempotencyTests(TransactionTestCase):

    def setUp(self):
        # 1. Create clinic
        self.clinic = Clinic.objects.create(
            name="Test Clinic",
            slug="test-clinic",
        )

        # 2. Create patient lead
        self.lead = Lead.objects.create(
            clinic=self.clinic,
            phone="+900000000001",
            name="Test Patient",
        )

        # 3. Create conversation
        self.conversation = Conversation.objects.create(
            lead=self.lead,
        )

        # 4. Create doctor
        self.doctor = Doctor.objects.create(
            clinic=self.clinic,
            name="Dr. Test",
            specialty="Dentist",
            is_active=True,
        )

        # 5. Select the next Monday
        today = timezone.localdate()
        days_until_monday = (7 - today.weekday()) % 7

        if days_until_monday == 0:
            days_until_monday = 7

        self.appointment_date = today + timedelta(
            days=days_until_monday
        )

        # 6. Set doctor's working hours
        DoctorWorkingHours.objects.create(
            doctor=self.doctor,
            weekday=self.appointment_date.weekday(),
            start_time=time(9, 0),
            end_time=time(17, 0),
            is_day_off=False,
        )

        self.idempotency_key = uuid.uuid4()

    def test_first_booking_creates_appointment(self):
        result = book_appointment(
            conversation=self.conversation,
            doctor_id=self.doctor.id,
            appointment_date=self.appointment_date.isoformat(),
            start_time="09:00",
            idempotency_key=self.idempotency_key,
        )

        self.assertTrue(result["success"])
        self.assertEqual(
            Appointment.objects.count(),
            1,
        )

        appointment = Appointment.objects.get()

        self.assertEqual(
            appointment.idempotency_key,
            self.idempotency_key,
        )

        self.assertEqual(appointment.status, "pending")

    def test_repeated_request_returns_existing_appointment(self):
        first_result = book_appointment(
            conversation=self.conversation,
            doctor_id=self.doctor.id,
            appointment_date=self.appointment_date.isoformat(),
            start_time="09:00",
            idempotency_key=self.idempotency_key,
        )

        second_result = book_appointment(
            conversation=self.conversation,
            doctor_id=self.doctor.id,
            appointment_date=self.appointment_date.isoformat(),
            start_time="09:00",
            idempotency_key=self.idempotency_key,
        )

        self.assertTrue(first_result["success"])
        self.assertTrue(second_result["success"])

        self.assertEqual(
            first_result["appointment_id"],
            second_result["appointment_id"],
        )

        self.assertEqual(
            Appointment.objects.count(),
            1,
        )

    def test_same_key_with_different_booking_is_rejected(self):
        book_appointment(
            conversation=self.conversation,
            doctor_id=self.doctor.id,
            appointment_date=self.appointment_date.isoformat(),
            start_time="09:00",
            idempotency_key=self.idempotency_key,
        )

        result = book_appointment(
            conversation=self.conversation,
            doctor_id=self.doctor.id,
            appointment_date=self.appointment_date.isoformat(),
            start_time="10:00",
            idempotency_key=self.idempotency_key,
        )

        self.assertFalse(result["success"])

        self.assertEqual(
            Appointment.objects.count(),
            1,
        )


    def test_two_parallel_requests_with_same_key_create_one_appointment(self):
        barrier = threading.Barrier(2)
        results = []
        errors = []

        conversation_id = self.conversation.id
        doctor_id = self.doctor.id
        appointment_date = self.appointment_date.isoformat()
        idempotency_key = self.idempotency_key

        def make_booking():
            close_old_connections()

            try:
                conversation = Conversation.objects.get(
                    id=conversation_id
                )

                barrier.wait(timeout=10)

                result = book_appointment(
                    conversation=conversation,
                    doctor_id=doctor_id,
                    appointment_date=appointment_date,
                    start_time="09:00",
                    idempotency_key=idempotency_key,
                )

                results.append(result)

            except Exception as exc:
                errors.append(exc)

            finally:
                close_old_connections()

        threads = [
            threading.Thread(target=make_booking),
            threading.Thread(target=make_booking),
        ]

        for thread in threads:
            thread.start()

        for thread in threads:
            thread.join(timeout=20)

        self.assertFalse(
            any(thread.is_alive() for thread in threads),
            "A booking thread did not finish in time.",
        )

        self.assertEqual(errors, [])

        self.assertEqual(len(results), 2)

        self.assertTrue(all(result["success"] for result in results))

        self.assertEqual(
            results[0]["appointment_id"],
            results[1]["appointment_id"],
        )

        self.assertEqual(
            Appointment.objects.count(),
            1,
        )

    def test_two_parallel_bookings_for_same_slot_with_different_keys(self):
        second_lead = Lead.objects.create(
            clinic=self.clinic,
            phone="+900000000002",
            name="Second Patient",
        )
        second_conversation = Conversation.objects.create(
            lead=second_lead,
        )

        barrier = threading.Barrier(2)
        results = []
        errors = []

        booking_data = [
            {
                "conversation_id": self.conversation.id,
                "key": uuid.uuid4(),
            },
            {
                "conversation_id": second_conversation.id,
                "key": uuid.uuid4(),
            },
        ]

        def make_booking(data):
            close_old_connections()

            try:
                conversation = Conversation.objects.get(
                    id=data["conversation_id"]
                )

                barrier.wait(timeout=10)

                result = book_appointment(
                    conversation=conversation,
                    doctor_id=self.doctor.id,
                    appointment_date=self.appointment_date.isoformat(),
                    start_time="09:00",
                    idempotency_key=data["key"],
                )

                results.append(result)

            except Exception as exc:
                errors.append(exc)

            finally:
                close_old_connections()

        threads = [
            threading.Thread(
                target=make_booking,
                args=(data,),
            )
            for data in booking_data
        ]

        for thread in threads:
            thread.start()

        for thread in threads:
            thread.join(timeout=20)

        self.assertFalse(
            any(thread.is_alive() for thread in threads),
            "A booking thread did not finish in time.",
        )

        self.assertEqual(errors, [])
        self.assertEqual(len(results), 2)

        successful = [
            result for result in results
            if result["success"]
        ]

        failed = [
            result for result in results
            if not result["success"]
        ]

        self.assertEqual(len(successful), 1)
        self.assertEqual(len(failed), 1)
        self.assertEqual(Appointment.objects.count(), 1)




    def test_execute_tool_passes_idempotency_key_to_booking_service(self):
        key = uuid.uuid4()

        slot = {
            "doctor_id": str(self.doctor.id),
            "doctor_name": self.doctor.name,
            "date": self.appointment_date.isoformat(),
            "start_time": "09:00",
            "duration_minutes": 40,
        }

        arguments = {
            "doctor_name": self.doctor.name,
            "date": self.appointment_date.isoformat(),
            "start_time": "09:00",
        }

        # Первый вызов: подготавливаем выбранный слот.
        self.conversation.pending_slots = [slot]
        self.conversation.save(update_fields=["pending_slots"])

        first_result = execute_tool(
            conversation=self.conversation,
            tool_name="book_appointment",
            arguments=arguments,
            idempotency_key=key,
        )

        self.assertTrue(first_result["success"], first_result)

        # Второй вызов: имитируем повторную попытку
        # того же AI tool call с тем же ключом.
        self.conversation.refresh_from_db()
        self.conversation.pending_slots = [slot]
        self.conversation.save(update_fields=["pending_slots"])

        second_result = execute_tool(
            conversation=self.conversation,
            tool_name="book_appointment",
            arguments=arguments,
            idempotency_key=key,
        )

        self.assertTrue(second_result["success"], second_result)

        self.assertEqual(
            first_result["appointment_id"],
            second_result["appointment_id"],
        )

        appointment = Appointment.objects.get()

        self.assertEqual(appointment.idempotency_key, key)
        self.assertEqual(Appointment.objects.count(), 1)



class PatientDashboardTests(APITestCase):

    def setUp(self):
        User = get_user_model()

        self.clinic = Clinic.objects.create(
            name="Dashboard Clinic",
            slug="dashboard-clinic",
        )

        self.user = User.objects.create_user(
            username="dashboard_patient",
            password="testpassword123",
        )

        self.lead = Lead.objects.create(
            clinic=self.clinic,
            user=self.user,
            name="Dashboard Patient",
            phone="+900000000099",
        )

    def test_patient_can_access_dashboard(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.get(
            "/api/appointments/patient/dashboard/"
        )

        self.assertEqual(response.status_code, 200)

        self.assertIn("patient", response.data)
        self.assertIn("upcoming_appointments", response.data)
        self.assertIn("appointment_history", response.data)
        self.assertIn("cancelled_appointments", response.data)

    def test_user_without_lead_gets_404(self):
        User = get_user_model()

        user_without_lead = User.objects.create_user(
            username="no_lead",
            password="testpassword123",
        )

        self.client.force_authenticate(user=user_without_lead)

        response = self.client.get(
            "/api/appointments/patient/dashboard/"
        )

        self.assertEqual(response.status_code, 404)


    def test_patient_sees_only_own_appointments(self):
        User = get_user_model()

        second_user = User.objects.create_user(
            username="second_patient",
            password="testpassword123",
        )

        second_lead = Lead.objects.create(
            clinic=self.clinic,
            user=second_user,
            name="Second Patient",
            phone="+900000000098",
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.get(
            "/api/appointments/patient/dashboard/"
        )

        self.assertEqual(response.status_code, 200)

        patient_ids = {
            item["lead"]
            for item in response.data["upcoming_appointments"]
        }

        self.assertNotIn(second_lead.id, patient_ids)

    def test_patient_sees_only_own_appointments(self):
        second_user = get_user_model().objects.create_user(
            username="second_patient",
            password="testpassword123",
        )

        second_lead = Lead.objects.create(
            clinic=self.clinic,
            user=second_user,
            name="Second Patient",
            phone="+900000000098",
        )

        doctor = Doctor.objects.create(
            clinic=self.clinic,
            name="Test Doctor",
            specialty="Dentist",
        )

        own_appointment = Appointment.objects.create(
            clinic=self.clinic,
            lead=self.lead,
            doctor=doctor,
            scheduled_at=timezone.now() + timedelta(days=1),

            status="confirmed",
        )

        foreign_appointment = Appointment.objects.create(
            clinic=self.clinic,
            lead=second_lead,
            doctor=doctor,
            scheduled_at=timezone.now() + timedelta(days=2),

            status="confirmed",
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.get(
            "/api/appointments/patient/dashboard/"
        )

        self.assertEqual(response.status_code, 200)

        returned_ids = {
            str(item["id"])
            for item in response.data["upcoming_appointments"]
        }

        self.assertIn(str(own_appointment.id), returned_ids)
        self.assertNotIn(str(foreign_appointment.id), returned_ids)
