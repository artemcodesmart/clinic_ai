
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import api from "../services/api";
import LogoutButton from "../components/LogoutButton";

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
                    localStorage.setItem("user_role", response.data.role);
                }
            } catch (error) {
                if (!cancelled) {
                    setError(
                        error.response?.status === 401
                            ? "Session expired. Please log in again."
                            : "Unable to identify the user."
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

            if (!conversationId || isNewConversation) {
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
                        setError("Session expired. Please log in again.");
                    } else if (
                        error.response?.status === 403 ||
                        error.response?.status === 404
                    ) {
                        setError("Chat not found or you don't have access.");
                    } else {
                        setError("Unable to load messages.");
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

    // RESET SCROLL
    useEffect(() => {
        didInitialScrollRef.current = false;
        isNearBottomRef.current = true;
    }, [conversationId]);

    // MARK AS READ
    useEffect(() => {
        if (!conversationId || isNewConversation) return;

        const markAsRead = async () => {
            try {
                await api.patch(`/conversations/${conversationId}/read/`);
            } catch (error) {
                console.error("READ ERROR:", error);
            }
        };

        markAsRead();
    }, [conversationId, isNewConversation]);

    // WEBSOCKET
    useEffect(() => {
        if (!conversationId || isNewConversation) return;

        const token = localStorage.getItem("access_token");

        if (!token) {
            setError("Session expired. Please log in again.");
            return;
        }

        const wsBase =
            import.meta.env.VITE_WS_URL || "ws://127.0.0.1:8001";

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

                    if (exists) return previousMessages;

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
            setError("Identifying user. Please try again.");
            return;
        }

        try {
            setSending(true);
            setError("");

            const endpoint =
                role === "admin"
                    ? "/conversations/send/"
                    : "/conversations/messages/";

            const data = { content: text };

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
                setError("Session expired. Please log in again.");
            } else if (
                error.response?.status === 403 ||
                error.response?.status === 404
            ) {
                setError("You don't have access to this chat.");
            } else {
                setError(
                    error.response?.data?.detail ||
                    "Unable to send message."
                );
            }
        } finally {
            setSending(false);
        }
    };

    // KEYBOARD
    const handleKeyDown = (event) => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            sendMessage();
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#F5F8F9] text-[#668995]">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#E1E9EB] border-t-[#123D35]" />
                <span className="text-sm font-medium">Loading chat...</span>
            </div>
        );
    }

    return (
        <div className="flex h-screen flex-col overflow-hidden bg-[#F5F8F9] text-[#123D35]">

            {/* HEADER */}
            <header className="z-10 flex shrink-0 items-center justify-between border-b border-[#E1E9EB] bg-white px-4 py-3 shadow-sm sm:px-8">
                <div className="flex min-w-0 items-center gap-3">

                    <button
                        type="button"
                        onClick={() => navigate("/conversations")}
                        aria-label="Back to conversations"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl text-[#668995] transition hover:bg-[#EAF1F3] hover:text-[#123D35]"
                    >
                        ←
                    </button>

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#123D35] text-xl text-white">
                        ✦
                    </div>

                    <div className="min-w-0">
                        <h2 className="truncate font-semibold text-[#123D35]">
                            Dental Clinic
                        </h2>

                        <span className="flex items-center gap-2 text-xs text-[#668995]">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            {role === "admin"
                                ? "Administrator"
                                : "AI Clinic Assistant"}
                        </span>
                    </div>
                </div>

                <LogoutButton />
            </header>

            {/* MESSAGES */}
            <main
                ref={chatBodyRef}
                onScroll={handleScroll}
                className="flex-1 overflow-y-auto px-4 py-6 sm:px-8"
            >
                <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">

                    {messages.length === 0 && (
                        <div className="flex min-h-full flex-col items-center justify-center py-10 text-center">

                            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-[#123D35] text-3xl text-white shadow-lg">
                                ✦
                            </div>

                            <span className="mb-3 text-xs font-bold tracking-[0.2em] text-[#668995]">
                                DENTAL AI ASSISTANT
                            </span>

                            <h3 className="mb-3 text-2xl font-semibold text-[#123D35]">
                                Welcome!
                            </h3>

                            <p className="mb-8 max-w-md text-sm leading-7 text-[#668995]">
                                I'm your dental clinic AI assistant.
                                I can help you find a doctor, learn about
                                available services and book an appointment.
                            </p>

                            <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">

                                <button
                                    type="button"
                                    onClick={() =>
                                        handleQuickAction("I want to book an appointment")
                                    }
                                    className="flex items-center gap-3 rounded-2xl border border-[#E1E9EB] bg-white p-4 text-left text-sm font-medium text-[#123D35] transition hover:border-[#91AEBB] hover:bg-[#EAF1F3]"
                                >
                                    <span className="text-xl">📅</span>
                                    Book an appointment
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        handleQuickAction("Which doctors work at the clinic?")
                                    }
                                    className="flex items-center gap-3 rounded-2xl border border-[#E1E9EB] bg-white p-4 text-left text-sm font-medium text-[#123D35] transition hover:border-[#91AEBB] hover:bg-[#EAF1F3]"
                                >
                                    <span className="text-xl">👨‍⚕️</span>
                                    Our doctors
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        handleQuickAction("What services and prices are available?")
                                    }
                                    className="flex items-center gap-3 rounded-2xl border border-[#E1E9EB] bg-white p-4 text-left text-sm font-medium text-[#123D35] transition hover:border-[#91AEBB] hover:bg-[#EAF1F3]"
                                >
                                    <span className="text-xl">💎</span>
                                    Services and prices
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        handleQuickAction("Tell me about the clinic")
                                    }
                                    className="flex items-center gap-3 rounded-2xl border border-[#E1E9EB] bg-white p-4 text-left text-sm font-medium text-[#123D35] transition hover:border-[#91AEBB] hover:bg-[#EAF1F3]"
                                >
                                    <span className="text-xl">ℹ️</span>
                                    About the clinic
                                </button>

                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    {messages.map((message) => {
                        const isAdmin = message.role === "admin";
                        const isAssistant = message.role === "assistant";
                        const isOwnMessage = !isAdmin && !isAssistant;

                        return (
                            <div
                                key={message.id}
                                className={`flex w-full ${
                                    isOwnMessage ? "justify-end" : "justify-start"
                                }`}
                            >
                                <div
                                    className={`max-w-[90%] rounded-2xl px-4 py-3 shadow-sm sm:max-w-[75%] ${
                                        isOwnMessage
                                            ? "rounded-br-md bg-[#123D35] text-white"
                                            : isAdmin
                                                ? "rounded-bl-md border border-[#E1E9EB] bg-[#EAF1F3] text-[#123D35]"
                                                : "rounded-bl-md border border-[#E1E9EB] bg-white text-[#123D35]"
                                    }`}
                                >
                                    <strong className="mb-2 block text-xs font-semibold opacity-80">
                                        {isAdmin
                                            ? "Administrator"
                                            : isAssistant
                                                ? "AI Assistant"
                                                : "You"}
                                    </strong>

                                    <p className="whitespace-pre-wrap break-words text-sm leading-6">
                                        {message.content ?? message.text ?? ""}
                                    </p>

                                    {message.created_at && (
                                        <small className="mt-2 block text-right text-[10px] opacity-60">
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
                        );
                    })}

                </div>
            </main>

            {/* INPUT */}
            <form
                className="shrink-0 border-t border-[#E1E9EB] bg-white px-4 py-4 sm:px-8"
                onSubmit={(event) => {
                    event.preventDefault();
                    sendMessage();
                }}
            >
                <div className="mx-auto flex w-full max-w-4xl items-end gap-3">

                    <textarea
                        value={messageText}
                        onChange={(event) => setMessageText(event.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Type your message..."
                        disabled={sending}
                        rows={1}
                        className="max-h-32 min-h-12 flex-1 resize-y rounded-2xl border border-[#E1E9EB] bg-[#F5F8F9] px-4 py-3 text-sm text-[#123D35] outline-none transition placeholder:text-[#91AEBB] focus:border-[#91AEBB] focus:ring-2 focus:ring-[#91AEBB]/20 disabled:opacity-60"
                    />

                    <button
                        type="submit"
                        disabled={sending || !messageText.trim() || !role}
                        aria-label="Send message"
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#123D35] text-2xl font-semibold text-white transition hover:bg-[#1B5147] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        {sending ? "..." : "↑"}
                    </button>

                </div>
            </form>

        </div>
    );
}

export default Chat;
