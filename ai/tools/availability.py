
from datetime import date, timedelta
from collections import defaultdict

from django.utils import timezone

from appointments.services import get_available_slots

from ai.tools.definitions import DURATION_OPTIONS


def handle_find_available_slots(conversation, arguments):
    """Поиск свободных слотов на конкретную дату."""

    clinic = conversation.lead.clinic
    today = timezone.localdate()

    try:
        requested_date = date.fromisoformat(arguments["date"])
        duration = int(arguments.get("duration_minutes", 40))
    except (ValueError, TypeError, KeyError):
        return {
            "success": False,
            "message": "Некорректная дата или длительность.",
        }

    if requested_date < today:
        return {
            "success": False,
            "message": "Нельзя искать запись в прошлом.",
        }

    if duration not in DURATION_OPTIONS:
        return {
            "success": False,
            "message": "Недопустимая длительность записи.",
        }

    slots = get_available_slots(
        clinic,
        requested_date,
        duration_minutes=duration,
    )

    grouped_slots = defaultdict(list)

    for slot in sorted(
        slots,
        key=lambda item: (
            item["start_time"],
            item["doctor_name"],
        ),
    ):
        grouped_slots[slot["doctor_id"]].append(slot)

    saved_slots = []

    for doctor_slots in grouped_slots.values():
        saved_slots.extend(doctor_slots[:5])

    saved_slots = [
        {
            **slot,
            "doctor_id": str(slot["doctor_id"]),
            "date": str(slot["date"]),
        }
        for slot in saved_slots
    ]

    conversation.pending_slots = saved_slots
    conversation.pending_selected_time = ""

    conversation.save(update_fields=[
        "pending_slots",
        "pending_selected_time",
    ])

    return {
        "success": True,
        "date": requested_date.isoformat(),
        "slots": saved_slots,
    }


def handle_find_available_dates(conversation, arguments):
    """Поиск свободных дат в указанном диапазоне."""

    clinic = conversation.lead.clinic
    today = timezone.localdate()

    try:
        start_date = date.fromisoformat(arguments["start_date"])
        days = int(arguments["days"])
        duration = int(arguments.get("duration_minutes", 40))
    except (ValueError, TypeError, KeyError):
        return {
            "success": False,
            "message": "Некорректные параметры поиска.",
        }

    if start_date < today or not 1 <= days <= 14:
        return {
            "success": False,
            "message": (
                "Выберите будущую дату и диапазон от 1 до 14 дней."
            ),
        }

    if duration not in DURATION_OPTIONS:
        return {
            "success": False,
            "message": "Недопустимая длительность записи.",
        }

    all_slots = []

    for offset in range(days):
        check_date = start_date + timedelta(days=offset)

        slots = get_available_slots(
            clinic,
            check_date,
            duration_minutes=duration,
        )

        for slot in slots:
            all_slots.append({
                **slot,
                "doctor_id": str(slot["doctor_id"]),
                "date": str(slot["date"]),
            })

    all_slots.sort(
        key=lambda item: (
            item["date"],
            item["start_time"],
            item["doctor_name"],
        )
    )

    offered_slots = all_slots[:10]

    conversation.pending_slots = offered_slots
    conversation.pending_selected_time = ""

    conversation.save(update_fields=[
        "pending_slots",
        "pending_selected_time",
    ])

    return {
        "success": True,
        "available_dates": sorted({
            slot["date"] for slot in offered_slots
        }),
        "slots": offered_slots,
    }


def handle_show_more_slots(conversation):
    """Показ дополнительных свободных слотов."""

    clinic = conversation.lead.clinic
    previous_slots = conversation.pending_slots or []

    if not previous_slots:
        return {
            "success": False,
            "message": "Сначала нужно найти свободное время.",
        }

    requested_date = date.fromisoformat(
        str(previous_slots[0]["date"])
    )

    duration = int(previous_slots[0]["duration_minutes"])

    slots = get_available_slots(
        clinic,
        requested_date,
        duration_minutes=duration,
    )

    shown = {
        (
            str(slot["doctor_id"]),
            str(slot["date"]),
            str(slot["start_time"])[:5],
        )
        for slot in previous_slots
    }

    grouped = defaultdict(list)

    for slot in sorted(
        slots,
        key=lambda item: (
            item["start_time"],
            item["doctor_name"],
        ),
    ):
        key = (
            str(slot["doctor_id"]),
            str(slot["date"]),
            str(slot["start_time"])[:5],
        )

        if key not in shown:
            grouped[str(slot["doctor_id"])].append(slot)

    new_slots = []

    for doctor_slots in grouped.values():
        new_slots.extend(doctor_slots[:5])

    new_slots = [
        {
            **slot,
            "doctor_id": str(slot["doctor_id"]),
            "date": str(slot["date"]),
        }
        for slot in new_slots
    ]

    conversation.pending_slots = previous_slots + new_slots

    conversation.save(update_fields=["pending_slots"])

    return {
        "success": True,
        "slots": new_slots,
        "message": (
            "Следующие свободные слоты."
            if new_slots
            else "Больше свободных слотов нет."
        ),
    }
