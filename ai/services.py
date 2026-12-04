

import json
import logging
from openai import OpenAIError
import uuid

from ai.clients.openai_client import OpenAIClient
from ai.prompts.receptionist import get_system_prompt
from ai.tools.definitions import TOOLS
from ai.tools.executor import execute_tool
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


                # Проверяем, не выдаёт ли AI обычный текст
                # за подтверждение реально созданной записи.
                booking_phrases = (
                    "запись создана",
                    "вы записаны",
                    "я записал вас",
                    "записал вас",
                    "записываю вас",
                    "запись оформлена",
                    "запись забронирована",
                )

                if any(
                    phrase in content.lower()
                    for phrase in booking_phrases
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
