
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import api from "../services/api";
import LogoutButton from "../components/LogoutButton";
import "./Chat.css";

function Chat() {
    const { conversationId } = useParams();
    const navigate = useNavigate();

    const isNewConversation = conversationId === "new";

    const [messages, setMessages] = useState([]);
    const [messageText, setMessageText] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");
    const [role, setRole] = useState(null);

    const chatBodyRef = useRef(null);
    const wsRef = useRef(null);
    const didInitialScrollRef = useRef(false);
    const isNearBottomRef = useRef(true);

    // LOAD USER

    useEffect(() => {
        let cancelled = false;

        const loadUser = async () => {
            try {
                const response = await api.get("/auth/me/");

                if (!cancelled) {
                    setRole(response.data.role);

                    localStorage.setItem(
                        "user_role",
                        response.data.role
                    );
                }
            } catch (error) {
                if (!cancelled) {
                    setError(
                        error.response?.status === 401
                            ? "Сессия истекла. Войдите снова."
                            : "Не удалось определить пользователя."
                    );
                }
            }
        };

        loadUser();

        return () => {
            cancelled = true;
        };
    }, []);

    // LOAD MESSAGES

    useEffect(() => {
        let cancelled = false;

        const loadMessages = async () => {
            setLoading(true);
            setError("");

            if (!conversationId) {
                setMessages([]);
                setLoading(false);
                return;
            }

            if (isNewConversation) {
                setMessages([]);
                setLoading(false);
                return;
            }

            try {
                const response = await api.get(
                    `/conversations/${conversationId}/messages/`
                );

                if (!cancelled) {
                    setMessages(response.data);
                }
            } catch (error) {
                if (!cancelled) {
                    if (error.response?.status === 401) {
                        setError("Сессия истекла. Войдите снова.");
                    } else if (
                        error.response?.status === 403 ||
                        error.response?.status === 404
                    ) {
                        setError(
                            "Чат не найден или у вас нет доступа."
                        );
                    } else {
                        setError(
                            "Не удалось загрузить сообщения."
                        );
                    }
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadMessages();

        return () => {
            cancelled = true;
        };
    }, [conversationId, isNewConversation]);

    // RESET SCROLL WHEN CHAT CHANGES

    useEffect(() => {
        didInitialScrollRef.current = false;
        isNearBottomRef.current = true;
    }, [conversationId]);

    // MARK AS READ

    useEffect(() => {
        if (!conversationId || isNewConversation) {
            return;
        }

        const markAsRead = async () => {
            try {
                await api.patch(
                    `/conversations/${conversationId}/read/`
                );
            } catch (error) {
                console.error("READ ERROR:", error);
            }
        };

        markAsRead();
    }, [conversationId, isNewConversation]);

    // WEBSOCKET

    useEffect(() => {
        if (!conversationId || isNewConversation) {
            return;
        }

        const token = localStorage.getItem("access_token");

        if (!token) {
            setError("Сессия истекла. Войдите снова.");
            return;
        }

        const wsBase =
            import.meta.env.VITE_WS_URL ||
            "ws://127.0.0.1:8001";

        const wsUrl =
            `${wsBase}/ws/conversation/${conversationId}/?token=${encodeURIComponent(token)}`;

        const ws = new WebSocket(wsUrl);

        wsRef.current = ws;

        ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);

                setMessages((previousMessages) => {
                    const exists = previousMessages.some(
                        (message) => message.id === data.id
                    );

                    if (exists) {
                        return previousMessages;
                    }

                    return [...previousMessages, data];
                });
            } catch (error) {
                console.error("WebSocket parse error:", error);
            }
        };

        ws.onerror = (error) => {
            console.error("WebSocket ERROR:", error);
        };

        return () => {
            if (
                ws.readyState === WebSocket.OPEN ||
                ws.readyState === WebSocket.CONNECTING
            ) {
                ws.close();
            }

            if (wsRef.current === ws) {
                wsRef.current = null;
            }
        };
    }, [conversationId, isNewConversation]);

    // SCROLL HANDLING

    const handleScroll = () => {
        const container = chatBodyRef.current;

        if (!container) return;

        const distanceFromBottom =
            container.scrollHeight -
            container.scrollTop -
            container.clientHeight;

        isNearBottomRef.current = distanceFromBottom < 100;
    };

    useEffect(() => {
        if (loading) return;

        const container = chatBodyRef.current;

        if (!container) return;

        if (!didInitialScrollRef.current) {
            container.scrollTop = container.scrollHeight;

            didInitialScrollRef.current = true;
            isNearBottomRef.current = true;

            return;
        }

        if (isNearBottomRef.current) {
            container.scrollTop = container.scrollHeight;
        }
    }, [messages, loading]);

    // QUICK ACTIONS

    const handleQuickAction = (text) => {
        setMessageText(text);
    };

    // SEND MESSAGE

    const sendMessage = async () => {
        const text = messageText.trim();

        if (!text || sending) return;

        if (!role) {
            setError("Определяем пользователя. Попробуйте ещё раз.");
            return;
        }

        try {
            setSending(true);
            setError("");

            const endpoint =
                role === "admin"
                    ? "/conversations/send/"
                    : "/conversations/messages/";

            const data = {
                content: text,
            };

            if (!isNewConversation) {
                data.conversation_id = conversationId;
            }

            const response = await api.post(endpoint, data);

            setMessageText("");

            if (
                isNewConversation &&
                response.data.conversation_id
            ) {
                navigate(
                    `/chat/${response.data.conversation_id}`,
                    { replace: true }
                );

                return;
            }

            if (!isNewConversation) {
                const messagesResponse = await api.get(
                    `/conversations/${conversationId}/messages/`
                );

                setMessages(messagesResponse.data);
            }
        } catch (error) {
            if (error.response?.status === 401) {
                setError("Сессия истекла. Войдите снова.");
            } else if (
                error.response?.status === 403 ||
                error.response?.status === 404
            ) {
                setError("У вас нет доступа к этому чату.");
            } else {
                setError(
                    error.response?.data?.detail ||
                    "Не удалось отправить сообщение."
                );
            }
        } finally {
            setSending(false);
        }
    };

    // KEYBOARD

    const handleKeyDown = (event) => {
        if (
            event.key === "Enter" &&
            !event.shiftKey
        ) {
            event.preventDefault();
            sendMessage();
        }
    };

    if (loading) {
        return (
            <div className="chat-loading">
                <div className="chat-loading-spinner" />
                <span>Загрузка чата...</span>
            </div>
        );
    }

    return (
        <div className="chat-page">

            <header className="chat-header">
                <div className="chat-header-left">

                    <button
                        className="chat-back-button"
                        onClick={() => navigate("/conversations")}
                        aria-label="Назад к диалогам"
                    >
                        ←
                    </button>

                    <div className="chat-avatar">
                        ✦
                    </div>

                    <div className="chat-header-info">
                        <h2>Dental Clinic</h2>

                        <span>
                            <i className="online-indicator" />

                            {role === "admin"
                                ? "Администратор"
                                : "AI-помощник клиники"}
                        </span>
                    </div>
                </div>

                <LogoutButton />
            </header>

            <main
                className="chat-body"
                ref={chatBodyRef}
                onScroll={handleScroll}
            >

                {messages.length === 0 && (
                    <div className="chat-welcome">

                        <div className="chat-welcome-icon">
                            ✦
                        </div>

                        <div className="chat-welcome-label">
                            DENTAL AI ASSISTANT
                        </div>

                        <h3>Добро пожаловать!</h3>

                        <p>
                            Я AI-ассистент стоматологической клиники.
                            Помогу подобрать врача, узнать стоимость
                            услуг и записаться на приём.
                        </p>

                        <div className="quick-actions">

                            <button
                                type="button"
                                onClick={() =>
                                    handleQuickAction(
                                        "Хочу записаться на приём"
                                    )
                                }
                            >
                                <span>📅</span>
                                Записаться на приём
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    handleQuickAction(
                                        "Какие врачи работают в клинике?"
                                    )
                                }
                            >
                                <span>👨‍⚕️</span>
                                Наши врачи
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    handleQuickAction(
                                        "Какие услуги и цены доступны?"
                                    )
                                }
                            >
                                <span>💎</span>
                                Услуги и цены
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    handleQuickAction(
                                        "Расскажите о клинике"
                                    )
                                }
                            >
                                <span>ℹ️</span>
                                О клинике
                            </button>

                        </div>
                    </div>
                )}

                {error && (
                    <div className="chat-error">
                        {error}
                    </div>
                )}

                {messages.map((message) => (
                    <div
                        key={message.id}
                        className={`message ${
                            message.role === "admin"
                                ? "admin-message"
                                : message.role === "assistant"
                                    ? "assistant-message"
                                    : "patient-message"
                        }`}
                    >
                        <div className="message-content">

                            <strong>
                                {message.role === "admin"
                                    ? "Администратор"
                                    : message.role === "assistant"
                                        ? "AI Assistant"
                                        : "Вы"}
                            </strong>

                            <p>
                                {message.content ??
                                    message.text ??
                                    ""}
                            </p>

                            {message.created_at && (
                                <small>
                                    {new Date(
                                        message.created_at
                                    ).toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    })}
                                </small>
                            )}

                        </div>
                    </div>
                ))}

            </main>

            <form
                className="chat-input-container"
                onSubmit={(event) => {
                    event.preventDefault();
                    sendMessage();
                }}
            >
                <textarea
                    value={messageText}
                    onChange={(event) =>
                        setMessageText(event.target.value)
                    }
                    onKeyDown={handleKeyDown}
                    placeholder="Напишите сообщение..."
                    disabled={sending}
                    rows={1}
                />

                <button
                    type="submit"
                    disabled={
                        sending ||
                        !messageText.trim() ||
                        !role
                    }
                    aria-label="Отправить сообщение"
                >
                    {sending ? "..." : "↑"}
                </button>
            </form>

        </div>
    );
}

export default Chat;
