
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
            <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#F5F8F8] text-[#829395]">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#DDE6E7] border-t-[#183B40]" />
                <span className="text-sm font-medium">
                    Loading conversation...
                </span>
            </div>
        );
    }

    return (
        <div className="flex h-[100dvh] flex-col overflow-hidden bg-[#F5F8F8] text-[#183B40]">

            {/* HEADER */}
            <header className="z-10 flex shrink-0 items-center justify-between border-b border-[#DDE6E7] bg-white px-4 py-3 sm:px-8">
                <div className="flex min-w-0 items-center gap-3">

                    <button
                        type="button"
                        onClick={() => navigate("/conversations")}
                        aria-label="Back to conversations"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl text-[#829395] transition hover:bg-[#F0F5F5] hover:text-[#183B40]"
                    >
                        ←
                    </button>

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#183B40] text-xl text-white">
                        ✦
                    </div>

                    <div className="min-w-0">
                        <h2 className="truncate font-semibold tracking-tight text-[#183B40]">
                            Dental Clinic
                        </h2>

                        <span className="flex items-center gap-2 text-xs text-[#829395]">
                            <span className="h-2 w-2 rounded-full bg-[#91AEBB]" />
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
                <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col gap-5">

                    {/* EMPTY STATE */}
                    {messages.length === 0 && (
                        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">

                            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-3xl bg-[#183B40] text-3xl text-white shadow-sm">
                                ✦
                            </div>

                            <span className="mb-3 text-[10px] font-semibold tracking-[0.22em] text-[#91AEBB]">
                                DENTAL CARE ASSISTANT
                            </span>

                            <h3 className="mb-3 text-2xl font-semibold tracking-tight text-[#183B40]">
                                How can we help you?
                            </h3>

                            <p className="mb-8 max-w-md text-sm leading-7 text-[#829395]">
                                Ask us about doctors, available services or
                                appointments. Our assistant is here to help
                                you find the right care.
                            </p>

                            <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">

                                <button
                                    type="button"
                                    onClick={() =>
                                        handleQuickAction("I want to book an appointment")
                                    }
                                    className="group flex items-center gap-4 rounded-2xl border border-[#DDE6E7] bg-white p-4 text-left transition hover:border-[#91AEBB] hover:bg-[#FAFCFC]"
                                >
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0F5F5] text-lg transition group-hover:bg-[#E7EFF0]">
                                        📅
                                    </span>

                                    <span>
                                        <span className="block text-sm font-semibold text-[#183B40]">
                                            Book an appointment
                                        </span>
                                        <span className="mt-1 block text-xs text-[#829395]">
                                            Find a convenient time
                                        </span>
                                    </span>

                                    <span className="ml-auto text-[#91AEBB] transition group-hover:translate-x-1">
                                        →
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        handleQuickAction("Which doctors work at the clinic?")
                                    }
                                    className="group flex items-center gap-4 rounded-2xl border border-[#DDE6E7] bg-white p-4 text-left transition hover:border-[#91AEBB] hover:bg-[#FAFCFC]"
                                >
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0F5F5] text-lg transition group-hover:bg-[#E7EFF0]">
                                        👨‍⚕️
                                    </span>

                                    <span>
                                        <span className="block text-sm font-semibold text-[#183B40]">
                                            Meet our doctors
                                        </span>
                                        <span className="mt-1 block text-xs text-[#829395]">
                                            Explore our specialists
                                        </span>
                                    </span>

                                    <span className="ml-auto text-[#91AEBB] transition group-hover:translate-x-1">
                                        →
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        handleQuickAction("What services and prices are available?")
                                    }
                                    className="group flex items-center gap-4 rounded-2xl border border-[#DDE6E7] bg-white p-4 text-left transition hover:border-[#91AEBB] hover:bg-[#FAFCFC]"
                                >
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0F5F5] text-lg transition group-hover:bg-[#E7EFF0]">
                                        ✧
                                    </span>

                                    <span>
                                        <span className="block text-sm font-semibold text-[#183B40]">
                                            Services and prices
                                        </span>
                                        <span className="mt-1 block text-xs text-[#829395]">
                                            Discover our treatments
                                        </span>
                                    </span>

                                    <span className="ml-auto text-[#91AEBB] transition group-hover:translate-x-1">
                                        →
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        handleQuickAction("Tell me about the clinic")
                                    }
                                    className="group flex items-center gap-4 rounded-2xl border border-[#DDE6E7] bg-white p-4 text-left transition hover:border-[#91AEBB] hover:bg-[#FAFCFC]"
                                >
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0F5F5] text-lg transition group-hover:bg-[#E7EFF0]">
                                        ℹ
                                    </span>

                                    <span>
                                        <span className="block text-sm font-semibold text-[#183B40]">
                                            About the clinic
                                        </span>
                                        <span className="mt-1 block text-xs text-[#829395]">
                                            Learn more about us
                                        </span>
                                    </span>

                                    <span className="ml-auto text-[#91AEBB] transition group-hover:translate-x-1">
                                        →
                                    </span>
                                </button>

                            </div>
                        </div>
                    )}

                    {/* ERROR */}
                    {error && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                            {error}
                        </div>
                    )}

                    {/* MESSAGE LIST */}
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
                                    className={`max-w-[90%] px-4 py-3 sm:max-w-[75%] ${
                                        isOwnMessage
                                            ? "rounded-2xl rounded-br-md bg-[#183B40] text-white"
                                            : isAdmin
                                                ? "rounded-2xl rounded-bl-md border border-[#DDE6E7] bg-[#EDF3F3] text-[#183B40]"
                                                : "rounded-2xl rounded-bl-md border border-[#DDE6E7] bg-white text-[#183B40]"
                                    }`}
                                >
                                    <strong className="mb-2 block text-[11px] font-semibold opacity-75">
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
                className="shrink-0 border-t border-[#DDE6E7] bg-white px-4 py-4 sm:px-8"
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
                        placeholder="Write your message..."
                        disabled={sending}
                        rows={1}
                        className="max-h-32 min-h-12 flex-1 resize-y rounded-2xl border border-[#DDE6E7] bg-[#F5F8F8] px-4 py-3 text-sm text-[#183B40] outline-none transition placeholder:text-[#9AABAE] focus:border-[#91AEBB] focus:ring-2 focus:ring-[#91AEBB]/20 disabled:opacity-60"
                    />

                    <button
                        type="submit"
                        disabled={sending || !messageText.trim() || !role}
                        aria-label="Send message"
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#183B40] text-2xl font-semibold text-white transition hover:bg-[#254F55] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        {sending ? "..." : "↑"}
                    </button>

                </div>

                <p className="mx-auto mt-2 max-w-4xl text-center text-[10px] text-[#A0AFB1]">
                    Press Enter to send · Shift + Enter for a new line
                </p>
            </form>

        </div>
    );
}

export default Chat;
