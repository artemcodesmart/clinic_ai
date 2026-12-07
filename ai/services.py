

import json
import logging
from openai import OpenAIError
import uuid
import re

from ai.clients.openai_client import OpenAIClient
from ai.prompts.receptionist import get_system_prompt
from ai.tools.definitions import TOOLS
from ai.tools.executor import execute_tool
from appointments.services import get_available_slots
import time



logger = logging.getLogger(__name__)


class AIService:
    client = OpenAIClient()

    @classmethod
    def generate_reply(cls, conversation):
        total_start = time.perf_counter()

        messages = [
            {
                "role": "system",
                "content": (
                    get_system_prompt()
                    + "\n\n"
                    + "Для записи пациента используй инструменты. "
                    + "Никогда не утверждай, что запись создана, "
                    + "если book_appointment не вернул success=true. "
                    + "Если инструмент не вызывался, запись не создана. "
                    + "Если операция завершилась ошибкой, сообщи об этом. "
                    + "Созданная запись ожидает подтверждения клиникой."
                ),
            }
        ]

        for message in conversation.messages.all().order_by("created_at"):
            role = (
                "user"
                if message.role == "patient"
                else "assistant"
            )

            messages.append({
                "role": role,
                "content": message.content,
            })

        # Автоматическая проверка времени после указанного часа.

        # Автоматическая проверка времени после указанного часа.
        latest_patient = (
            conversation.messages
            .filter(role="patient")
            .order_by("-created_at")
            .first()
        )

        if latest_patient and isinstance(latest_patient.content, str):
            text = latest_patient.content.lower()

            match = re.search(
                r"после\s*(\d{1,2})(?::(\d{2}))?",
                text,
            )

            if match:
                from datetime import date as date_type

                from appointments.models import Doctor

                after_time = (
                    f"{int(match.group(1)):02d}:"
                    f"{int(match.group(2) or 0):02d}"
                )

                # Берём дату из последнего поиска слотов.
                if conversation.pending_slots:
                    requested_date = date_type.fromisoformat(
                        str(conversation.pending_slots[0]["date"])
                    )
                    duration = int(
                        conversation.pending_slots[0]["duration_minutes"]
                    )

                    # Ищем все доступные слоты напрямую, без пагинации.
                    all_slots = get_available_slots(
                        conversation.lead.clinic,
                        requested_date,
                        duration_minutes=duration,
                    )

                    # Определяем врача из предыдущего ответа AI.
                    previous_answer = (
                        conversation.messages
                        .filter(role="assistant")
                        .order_by("-created_at")
                        .first()
                    )

                    def normalize(value):
                        return "".join(
                            char.casefold()
                            for char in value
                            if char.isalnum()
                        )

                    doctor_name = None

                    if previous_answer:
                        answer = normalize(previous_answer.content)

                        for doctor in Doctor.objects.filter(
                            clinic=conversation.lead.clinic,
                            is_active=True,
                        ):
                            if normalize(doctor.name) in answer:
                                doctor_name = doctor.name
                                break

                    available = [
                        slot
                        for slot in all_slots
                        if slot["start_time"][:5] >= after_time
                        and (
                            doctor_name is None
                            or normalize(slot["doctor_name"])
                            == normalize(doctor_name)
                        )
                    ]

                    available.sort(key=lambda slot: slot["start_time"])

                    if available:
                        lines = [
                            f"{slot['doctor_name']} — {slot['start_time']}"
                            for slot in available
                        ]

                        return (
                            f"Свободное время после {after_time} "
                            f"на {requested_date}:\n"
                            + "\n".join(lines)
                        )

                    return (
                        f"Свободных слотов после {after_time} "
                        "не найдено."
                    )

        for _ in range(5):

            try:
                api_start = time.perf_counter()
                assistant_message = cls.client.chat(
                    messages,
                    tools=TOOLS,
                )
                api_time = time.perf_counter() - api_start
                logger.info(
                    "OpenAI response time: %.2f seconds",
                    api_time,
                )
            except (OpenAIError, RuntimeError):
                logger.exception("OpenAI API request failed")

                return (
                    "Сейчас система временно недоступна. "
                    "Пожалуйста, попробуйте немного позже."
                )

            print("AI TOOL CALLS:", assistant_message.tool_calls)
            print("AI CONTENT:", assistant_message.content)

            # OpenAI ответил обычным текстом
            if not assistant_message.tool_calls:
                content = assistant_message.content or ""

                if not content.strip():
                    logger.warning("OpenAI returned empty content.")
                    return (
                        "Не удалось получить ответ. "
                        "Пожалуйста, попробуйте ещё раз."
                    )

                # Без вызова инструмента нельзя подтверждать новую запись.
                booking_claim_patterns = (
                    r"\bзапись\b.{0,60}\b(создана|оформлена|забронирована|подтверждена)\b",
                    r"\b(вы записаны|я записал вас|записал вас)\b",
                    r"\bappointment\b.{0,60}\b(created|booked|confirmed)\b",
                )

                if any(
                        re.search(pattern, content.lower())
                        for pattern in booking_claim_patterns
                ):
                    logger.warning(
                        "AI attempted to confirm booking without "
                        "calling book_appointment."
                    )
                    return (
                        "Я пока не создал запись. "
                        "Пожалуйста, уточните выбранное время."
                    )

                return content

            messages.append(
                assistant_message.model_dump(exclude_none=True)
            )

            # Здесь храним реальный результат бронирования.
            booking_result = None

            for tool_call in assistant_message.tool_calls:

                tool_name = tool_call.function.name

                try:
                    arguments = json.loads(
                        tool_call.function.arguments
                    )

                    idempotency_key = None

                    if tool_name == "book_appointment":
                        idempotency_key = uuid.uuid5(
                            uuid.NAMESPACE_URL,
                            f"openai-tool-call:{tool_call.id}",
                        )
                    tool_start = time.perf_counter()

                    result = execute_tool(
                        conversation=conversation,
                        tool_name=tool_name,
                        arguments=arguments,
                        idempotency_key=idempotency_key,
                    )
                    tool_time = time.perf_counter() - tool_start

                    logger.info(
                        "Tool %s execution time: %.2f seconds",
                        tool_name,
                        tool_time,
                    )
                except Exception:
                    logger.exception(
                        "Error executing AI tool: %s",
                        tool_name,
                    )

                    result = {
                        "success": False,
                        "message": (
                            "Не удалось выполнить операцию. "
                            "Попробуй ещё раз."
                        ),
                    }

                print("TOOL RESULT:", result)

                if tool_name == "book_appointment":
                    booking_result = result

                messages.append({
                    "role": "tool",
                    "tool_call_id": tool_call.id,
                    "content": json.dumps(
                        result,
                        ensure_ascii=False,
                        default=str,
                    ),
                })

            # Главное: результат бронирования проверяет Django,
            # а не текст, который сгенерировала модель.
            if booking_result is not None:

                if not booking_result.get("success"):
                    return booking_result.get(
                        "message",
                        "Не удалось создать запись. Попробуй ещё раз.",
                    )
                logger.info(
                    "AI total response time: %.2f seconds",
                    time.perf_counter() - total_start,
                )

                return booking_result.get(
                    "message",
                    "Запись успешно создана и ожидает подтверждения клиникой.",
                )

        raise RuntimeError(
            "OpenAI exceeded the maximum number of tool calls."
        )
