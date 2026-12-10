
from ai.tools.doctors import handle_list_doctors

from ai.tools.availability import (
    handle_find_available_slots,
    handle_find_available_dates,
    handle_show_more_slots,
)

from ai.tools.appointments import (
    handle_book_appointment,
    handle_find_my_appointments,
    handle_cancel_appointment,
    handle_reschedule_appointment,
)


def execute_tool(
    conversation,
    tool_name,
    arguments,
    idempotency_key=None,
):
    """
    Выполняет инструмент, вызванный OpenAI.

    conversation — текущая беседа пациента.
    tool_name — название инструмента.
    arguments — аргументы OpenAI.
    idempotency_key — ключ идемпотентности бронирования.
    """

    if not isinstance(arguments, dict):
        return {
            "success": False,
            "message": "Некорректные аргументы инструмента.",
        }

    handlers = {
        "list_doctors": lambda: handle_list_doctors(
            conversation
        ),

        "find_available_slots": lambda: handle_find_available_slots(
            conversation,
            arguments,
        ),

        "find_available_dates": lambda: handle_find_available_dates(
            conversation,
            arguments,
        ),

        "show_more_slots": lambda: handle_show_more_slots(
            conversation
        ),

        "book_appointment": lambda: handle_book_appointment(
            conversation,
            arguments,
            idempotency_key=idempotency_key,
        ),

        "find_my_appointments": lambda: handle_find_my_appointments(
            conversation
        ),

        "cancel_appointment": lambda: handle_cancel_appointment(
            conversation,
            arguments,
        ),

        "reschedule_appointment": lambda: handle_reschedule_appointment(
            conversation,
            arguments,
        ),
    }

    handler = handlers.get(tool_name)

    if handler is None:
        return {
            "success": False,
            "message": "Неизвестный инструмент.",
        }

    return handler()
