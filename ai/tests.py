
from types import SimpleNamespace
from unittest.mock import Mock, patch

from django.test import TestCase

from ai.services import AIService


class AIServiceBookingTests(TestCase):

    def setUp(self):
        self.conversation = Mock()
        self.conversation.messages.all.return_value.order_by.return_value = []

        tool_call = SimpleNamespace(
            id="call_test_123",
            function=SimpleNamespace(
                name="book_appointment",
                arguments="{}",
            ),
        )

        self.assistant_message = SimpleNamespace(
            tool_calls=[tool_call],
            content=None,
            model_dump=lambda **kwargs: {
                "role": "assistant",
                "tool_calls": [],
            },
        )

    @patch("ai.services.execute_tool")
    def test_failed_booking_returns_error_message(self, mock_execute):
        mock_execute.return_value = {
            "success": False,
            "message": "Это время уже занято.",
        }

        with patch.object(
            AIService.client,
            "chat",
            return_value=self.assistant_message,
        ):
            response = AIService.generate_reply(self.conversation)

        self.assertEqual(response, "Это время уже занято.")

    @patch("ai.services.execute_tool")
    def test_successful_booking_returns_confirmation(self, mock_execute):
        mock_execute.return_value = {
            "success": True,
            "message": "Запись создана и ожидает подтверждения клиникой.",
        }

        with patch.object(
            AIService.client,
            "chat",
            return_value=self.assistant_message,
        ):
            response = AIService.generate_reply(self.conversation)

        self.assertEqual(
            response,
            "Запись создана и ожидает подтверждения клиникой.",
        )


    @patch("ai.services.execute_tool")
    def test_ai_cannot_confirm_booking_without_tool_call(self, mock_execute):
        assistant_message = SimpleNamespace(
            tool_calls=[],
            content="Вы записаны на завтра в 10:00!",
        )

        with patch.object(
            AIService.client,
            "chat",
            return_value=assistant_message,
        ):
            response = AIService.generate_reply(self.conversation)

        self.assertEqual(
            response,
            "Я пока не создал запись. "
            "Пожалуйста, уточните выбранное время.",
        )

        mock_execute.assert_not_called()



    @patch("ai.services.execute_tool")
    def test_ai_cannot_confirm_booking_after_searching_slots(
        self, mock_execute
    ):
        search_call = SimpleNamespace(
            id="call_search_123",
            function=SimpleNamespace(
                name="find_available_slots",
                arguments="{}",
            ),
        )

        search_response = SimpleNamespace(
            tool_calls=[search_call],
            content=None,
            model_dump=lambda **kwargs: {
                "role": "assistant",
                "tool_calls": [],
            },
        )

        final_response = SimpleNamespace(
            tool_calls=[],
            content="Вы записаны на завтра в 10:00!",
        )

        mock_execute.return_value = {
            "success": True,
            "message": "Найдены свободные слоты.",
        }

        with patch.object(
            AIService.client,
            "chat",
            side_effect=[search_response, final_response],
        ):
            response = AIService.generate_reply(self.conversation)

        self.assertEqual(
            response,
            "Я пока не создал запись. "
            "Пожалуйста, уточните выбранное время.",
        )

        mock_execute.assert_called_once()

    @patch("ai.services.execute_tool")
    def test_search_then_successful_booking_returns_confirmation(
        self, mock_execute
    ):
        search_call = SimpleNamespace(
            id="call_search_456",
            function=SimpleNamespace(
                name="find_available_slots",
                arguments="{}",
            ),
        )

        booking_call = SimpleNamespace(
            id="call_booking_456",
            function=SimpleNamespace(
                name="book_appointment",
                arguments="{}",
            ),
        )

        search_response = SimpleNamespace(
            tool_calls=[search_call],
            content=None,
            model_dump=lambda **kwargs: {
                "role": "assistant",
                "tool_calls": [],
            },
        )

        booking_response = SimpleNamespace(
            tool_calls=[booking_call],
            content=None,
            model_dump=lambda **kwargs: {
                "role": "assistant",
                "tool_calls": [],
            },
        )

        mock_execute.side_effect = [
            {
                "success": True,
                "message": "Найдены свободные слоты.",
            },
            {
                "success": True,
                "message": (
                    "Запись создана и ожидает подтверждения клиникой."
                ),
            },
        ]

        with patch.object(
            AIService.client,
            "chat",
            side_effect=[search_response, booking_response],
        ):
            response = AIService.generate_reply(self.conversation)

        self.assertEqual(
            response,
            "Запись создана и ожидает подтверждения клиникой.",
        )

        self.assertEqual(mock_execute.call_count, 2)

        self.assertEqual(
            mock_execute.call_args_list[0].kwargs["tool_name"],
            "find_available_slots",
        )

        self.assertEqual(
            mock_execute.call_args_list[1].kwargs["tool_name"],
            "book_appointment",
        )

    def test_openai_api_error_returns_friendly_message(self):
        with patch.object(
                AIService.client,
                "chat",
                side_effect=RuntimeError("OpenAI API unavailable"),
        ):
            response = AIService.generate_reply(self.conversation)

        self.assertEqual(
            response,
            "Сейчас система временно недоступна. "
            "Пожалуйста, попробуйте немного позже.",
        )


    def test_empty_openai_response_returns_friendly_message(self):
        empty_response = SimpleNamespace(
            tool_calls=None,
            content="",
        )

        with patch.object(
            AIService.client,
            "chat",
            return_value=empty_response,
        ):
            response = AIService.generate_reply(self.conversation)

        self.assertEqual(
            response,
            "Не удалось получить ответ. "
            "Пожалуйста, попробуйте ещё раз.",
        )
