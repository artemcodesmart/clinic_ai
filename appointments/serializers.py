from rest_framework import serializers


from appointments.models import Appointment,Doctor
from datetime import date


class AppointmentSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source="lead.name",read_only=True,)
    patient_phone = serializers.CharField(source="lead.phone",read_only=True,)
    doctor_name = serializers.CharField(
        source="doctor.name",
        read_only=True,
        allow_null=True,
    )


    class Meta:
        model = Appointment

        fields = [


            "id",
            "clinic",
            "lead",
            "patient_name",
            "patient_phone",
            "doctor_name",
            "doctor",
            "scheduled_at",
            "status",
            "notes",
            "created_at",

        ]

        read_only_fields = ["id", "clinic", "lead","doctor", "status", "created_at", "patient_name", "patient_phone",]



class AppointmentStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Appointment
        fields = ["status"]


class DoctorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Doctor
        fields = ["id", "name", "specialty","photo",]


class AppointmentEditSerializer(serializers.ModelSerializer):
    doctor = serializers.PrimaryKeyRelatedField(
        queryset=Doctor.objects.none(),
        required=False,
        allow_null=True,
    )

    class Meta:
        model = Appointment
        fields = ["scheduled_at", "doctor", "notes"]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)

        request = self.context.get("request")
        clinic = getattr(request.user, "clinic", None) if request else None

        if clinic:
            self.fields["doctor"].queryset = Doctor.objects.filter(
                clinic=clinic,
                is_active=True,
            )

    def validate_scheduled_at(self, value):
        from django.utils import timezone

        if value <= timezone.now():
            raise serializers.ValidationError(
                "Appointment must be scheduled in the future."
            )

        return value

class PatientBookingSerializer(serializers.Serializer):
    doctor_id = serializers.UUIDField()
    date = serializers.DateField()
    start_time = serializers.TimeField()
    duration_minutes = serializers.IntegerField(
        min_value=15,
        max_value=60,
        default=40,
    )
    idempotency_key = serializers.UUIDField()




from appointments.models import DoctorWorkingHours


class DoctorWorkingHoursSerializer(serializers.ModelSerializer):
    class Meta:
        model = DoctorWorkingHours
        fields = ["weekday", "start_time", "end_time", "is_day_off"]

    def validate(self, attrs):
        is_day_off = attrs.get(
            "is_day_off",
            getattr(self.instance, "is_day_off", False),
        )
        start_time = attrs.get(
            "start_time",
            getattr(self.instance, "start_time", None),
        )
        end_time = attrs.get(
            "end_time",
            getattr(self.instance, "end_time", None),
        )

        if not is_day_off:
            if not start_time or not end_time:
                raise serializers.ValidationError(
                    "Укажите время начала и окончания рабочего дня."
                )

            if start_time >= end_time:
                raise serializers.ValidationError(
                    "Время окончания должно быть позже времени начала."
                )

        return attrs

    def validate_weekday(self, value):
        if value not in range(7):
            raise serializers.ValidationError(
                "День недели должен быть от 0 до 6."
            )
        return value
