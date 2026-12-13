from rest_framework import serializers
import uuid

from clinics.models import Clinic,ClinicBranding,ClinicAsset
from clinics.models import ClinicPage
import copy

class ClinicPublicSerializer(serializers.ModelSerializer):
    branding = serializers.SerializerMethodField()
    pages = serializers.SerializerMethodField()

    class Meta:
        model = Clinic
        fields = [
            "name",
            "slug",
            "phone",
            "email",
            "address",
            "branding",
            "pages",
        ]

    def get_branding(self, obj):
        try:
            branding = obj.branding
        except ClinicBranding.DoesNotExist:
            return None

        return ClinicBrandingSerializer(
            branding,
            context=self.context,
        ).data

    def get_pages(self, obj):
        pages = obj.pages.filter(
            is_published=True
        ).order_by("created_at")

        return ClinicPagePublicSerializer(
            pages,
            many=True,
            context=self.context,
        ).data

class ClinicBrandingSerializer(serializers.ModelSerializer):
    class Meta:
        model = ClinicBranding
        fields = [
            "logo",
            "favicon",
            "colors",
            "typography",
            "global_styles",
        ]


class ClinicPageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ClinicPage
        fields = [
            "id",
            "slug",
            "title",
            "sections",
            "is_published",
        ]
        read_only_fields = ["id", "is_published"]

    def validate_sections(self, sections):
        if not isinstance(sections, list):
            raise serializers.ValidationError(
                "Sections must be a list."
            )

        request = self.context.get("request")
        clinic = getattr(request.user, "clinic", None) if request else None

        if not clinic:
            raise serializers.ValidationError(
                "You do not have access to a clinic."
            )

        for index, section in enumerate(sections):
            if not isinstance(section, dict):
                raise serializers.ValidationError(
                    f"Section {index} must be an object."
                )

            image_id = section.get("image")

            if image_id is None:
                continue

            try:
                asset_id = serializers.UUIDField().run_validation(
                    image_id
                )
            except serializers.ValidationError:
                raise serializers.ValidationError(
                    f"Invalid image ID in section {index}."
                )

            asset_exists = ClinicAsset.objects.filter(
                id=asset_id,
                clinic=clinic,
            ).exists()

            if not asset_exists:
                raise serializers.ValidationError(
                    f"Image in section {index} does not exist "
                    "or does not belong to your clinic."
                )

        return sections

    def to_representation(self, instance):
        data = super().to_representation(instance)

        # Создаём независимую копию JSON
        data["sections"] = copy.deepcopy(data["sections"])

        image_ids = []

        for section in data["sections"]:
            if not isinstance(section, dict):
                continue

            image = section.get("image")

            # Поддерживаем UUID и старый формат объекта
            if isinstance(image, dict):
                image_id = image.get("id")
            else:
                image_id = image

            if image_id:
                image_ids.append(image_id)

        assets = ClinicAsset.objects.filter(
            clinic=instance.clinic,
            id__in=image_ids,
        )

        assets_by_id = {
            str(asset.id): asset
            for asset in assets
        }

        for section in data["sections"]:
            if not isinstance(section, dict):
                continue

            image = section.get("image")

            if not image:
                continue

            image_id = (
                image.get("id")
                if isinstance(image, dict)
                else image
            )

            asset = assets_by_id.get(str(image_id))

            if not asset:
                continue

            image_url = asset.file.url

            request = self.context.get("request")

            if request:
                image_url = request.build_absolute_uri(image_url)

            section["image"] = {
                "id": str(asset.id),
                "url": image_url,
                "alt_text": asset.alt_text,
            }

        return data


class ClinicAssetSerializer(serializers.ModelSerializer):
    class Meta:
        model = ClinicAsset
        fields = [
            "id",
            "name",
            "file",
            "alt_text",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]



class ClinicSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = Clinic
        fields = [
            "id",
            "name",
            "slug",
            "phone",
            "email",
            "address",
            "is_active",
        ]
        read_only_fields = ["id", "slug", "is_active"]


class ClinicPagePublicSerializer(serializers.ModelSerializer):
    sections = serializers.SerializerMethodField()

    class Meta:
        model = ClinicPage
        fields = [
            "slug",
            "title",
            "sections",
        ]

    def get_sections(self, obj):
        sections = obj.published_sections or []

        request = self.context.get("request")

        image_ids = []

        for section in sections:
            image = section.get("image")

            if isinstance(image, dict):
                image = image.get("id")

            if image:
                try:
                    image_ids.append(uuid.UUID(str(image)))
                except (ValueError, TypeError):
                    continue

        assets = ClinicAsset.objects.filter(
            clinic=obj.clinic,
            id__in=image_ids,
        )

        assets_by_id = {
            str(asset.id): asset
            for asset in assets
        }

        result = []

        for section in sections:
            section = dict(section)
            image = section.get("image")

            if isinstance(image, dict):
                image_id = image.get("id")
            else:
                image_id = image

            if image_id:
                try:
                    asset = assets_by_id.get(str(uuid.UUID(str(image_id))))
                except (ValueError, TypeError):
                    asset = None

                if asset and asset.file:
                    image_url = asset.file.url

                    if request:
                        image_url = request.build_absolute_uri(image_url)

                    section["image"] = {
                        "id": str(asset.id),
                        "url": image_url,
                        "alt_text": asset.alt_text,
                    }

            result.append(section)

        return result