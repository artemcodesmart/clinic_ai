
from appointments.services import (
    book_appointment,
    get_patient_appointments,
    cancel_appointment,
    reschedule_appointment,
)

from ai.tools.definitions import DURATION_OPTIONS


def handle_book_appointment(
    conversation,
    arguments,
    idempotency_key=None,
):
    """Создание записи на ранее предложенный свободный слот."""

    try:
        requested = {
            "doctor_name": str(arguments["doctor_name"]).strip(),
            "date": str(arguments["date"]).strip(),
            "start_time": str(arguments["start_time"]).strip()[:5],
        }
    except (ValueError, TypeError, KeyError):
        return {
            "success": False,
            "message": "Некорректные параметры записи.",
        }

    normalized_name = "".join(
        requested["doctor_name"].split()
    ).casefold()

    selected_slot = next(
        (
            slot
            for slot in (conversation.pending_slots or [])
            if "".join(
                str(slot.get("doctor_name", "")).split()
            ).casefold() == normalized_name
            and str(slot.get("date")) == requested["date"]
            and str(slot.get("start_time", ""))[:5]
            == requested["start_time"]
        ),
        None,
    )

    if selected_slot is None:
        return {
            "success": False,
            "message": (
                "Не удалось найти выбранное время среди "
                "предложенных слотов. Уточни врача и время."
            ),
        }

    duration = int(selected_slot["duration_minutes"])

    if duration not in DURATION_OPTIONS:
        return {
            "success": False,
            "message": "Недопустимая длительность слота.",
        }

    result = book_appointment(
        conversation=conversation,
        doctor_id=selected_slot["doctor_id"],
        appointment_date=selected_slot["date"],
        start_time=selected_slot["start_time"],
        duration_minutes=duration,
        idempotency_key=idempotency_key,
    )

    if result.get("success"):
        conversation.pending_slots = []
        conversation.pending_selected_time = ""

        conversation.save(update_fields=[
            "pending_slots",
            "pending_selected_time",
        ])

    return result


def handle_find_my_appointments(conversation):
    """Получение записей текущего пациента."""

    return {
        "success": True,
        "appointments": get_patient_appointments(conversation),
    }


def handle_cancel_appointment(conversation, arguments):
    """Отмена записи текущего пациента."""

    appointment_id = arguments.get("appointment_id")

    if not appointment_id:
        return {
            "success": False,
            "message": "Не указан ID записи.",
        }

    return cancel_appointment(
        conversation,
        str(appointment_id),
    )


def handle_reschedule_appointment(conversation, arguments):
    """Перенос записи текущего пациента."""

    try:
        appointment_id = str(arguments["appointment_id"])
        new_date = str(arguments["new_date"])
        new_start_time = str(arguments["new_start_time"])
    except (ValueError, TypeError, KeyError):
        return {
            "success": False,
            "message": "Не указаны параметры переноса.",
        }

    return reschedule_appointment(
        conversation,
        appointment_id,
        new_date,
        new_start_time,
    )
