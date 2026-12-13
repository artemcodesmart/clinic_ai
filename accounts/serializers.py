from django.contrib.auth.models import User
from rest_framework import serializers
from accounts.services import AccountService

from clinics.models import Clinic

class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField(required=False)
    password = serializers.CharField(write_only=True)
    clinic_name = serializers.CharField(max_length=255)
    def create(self, validated_data):
        return AccountService.register(**validated_data)

class MeSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    username = serializers.CharField()
    email = serializers.CharField()
    role = serializers.SerializerMethodField()
    clinic = serializers.SerializerMethodField()

    def get_role(self, obj):
        if getattr(obj, "clinic", None):
            return "admin"

        return "patient"

    def get_clinic(self, obj):
        clinic = getattr(obj, "clinic", None)

        if not clinic:
            lead = getattr(obj, "lead", None)
            clinic = lead.clinic if lead else None

        if not clinic:
            return None

        return {
            "name": clinic.name,
            "slug": clinic.slug,
        }
class PatientRegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField(required=False, allow_blank=True)
    password = serializers.CharField(write_only=True)
    name = serializers.CharField(max_length=255)
    phone = serializers.CharField(max_length=50)

    def create(self, validated_data):
        clinic = self.context["clinic"]

        return AccountService.register_patient(
            clinic=clinic,
            **validated_data,
        )
