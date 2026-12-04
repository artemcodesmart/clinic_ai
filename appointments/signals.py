from django.db import transaction
from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from django.core.cache import cache

from .models import Doctor


def invalidate_doctors_cache(clinic_id):
    cache_key = f"clinic:{clinic_id}:doctors"
    cache.delete(cache_key)


@receiver(post_save, sender=Doctor)
def invalidate_doctors_cache_on_save(sender, instance, **kwargs):
    clinic_id = instance.clinic_id

    transaction.on_commit(
        lambda: invalidate_doctors_cache(clinic_id)
    )


@receiver(post_delete, sender=Doctor)
def invalidate_doctors_cache_on_delete(sender, instance, **kwargs):
    clinic_id = instance.clinic_id

    transaction.on_commit(
        lambda: invalidate_doctors_cache(clinic_id)
    )