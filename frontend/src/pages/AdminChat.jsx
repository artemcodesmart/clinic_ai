
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";
import LogoutButton from "../components/LogoutButton";

function Chat() {
    const { conversationId } = useParams();

    const [messages, setMessages] = useState([]);
    const [messageText, setMessageText] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");

    const messagesEndRef = useRef(null);
    const socketRef = useRef(null);

    // LOAD MESSAGES

    const loadMessages = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                `/conversations/${conversationId}/messages/`
            );

            setMessages(response.data);
        } catch (error) {
            console.error("Messages error:", error);
            setError("Unable to load messages.");
        } finally {
            setLoading(false);
        }
    };

    // WEBSOCKET

    useEffect(() => {
        if (!conversationId) return;

        const token = localStorage.getItem("access_token");

        const wsBase = (
            import.meta.env.VITE_WS_URL || "ws://127.0.0.1:8001"
        ).replace(/\/$/, "");

        const socket = new WebSocket(
            `${wsBase}/ws/conversation/${conversationId}/?token=${encodeURIComponent(token || "")}`
        );

        socketRef.current = socket;

        socket.onopen = () => {
            console.log("WebSocket connected");
        };

        socket.onmessage = (event) => {
            try {
                const message = JSON.parse(event.data);

                setMessages((previousMessages) => {
                    const exists = previousMessages.some(
                        (item) => item.id === message.id
                    );

                    if (exists) return previousMessages;

                    return [...previousMessages, message];
                });
            } catch (error) {
                console.error("WebSocket message error:", error);
            }
        };

        socket.onerror = (error) => {
            console.error("WebSocket error:", error);
        };

        socket.onclose = (event) => {
            console.log("WebSocket closed:", event.code, event.reason);
        };

        return () => {
            if (
                socket.readyState === WebSocket.OPEN ||
                socket.readyState === WebSocket.CONNECTING
            ) {
                socket.close();
            }

            if (socketRef.current === socket) {
                socketRef.current = null;
            }
        };
    }, [conversationId]);

    // MARK AS READ

    const markAsRead = async () => {
        try {
            await api.patch(
                `/conversations/${conversationId}/read/`
            );
        } catch (error) {
            console.error("Mark as read error:", error);
        }
    };

    // OPEN CONVERSATION

    useEffect(() => {
        if (!conversationId) return;

        loadMessages();
        markAsRead();
    }, [conversationId]);

    // AUTO SCROLL

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [messages]);

    // SEND MESSAGE

    const sendMessage = async (event) => {
        event.preventDefault();

        const text = messageText.trim();

        if (!text || sending) return;

        try {
            setSending(true);
            setError("");

            await api.post("/conversations/send/", {
                conversation_id: conversationId,
                content: text,
            });

            setMessageText("");
        } catch (error) {
            console.error("Send message error:", error);

            if (error.response) {
                console.error("Server response:", error.response.data);
            }

            setError("Unable to send message. Please try again.");
        } finally {
            setSending(false);
        }
    };

    // ENTER TO SEND

    const handleKeyDown = (event) => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            sendMessage(event);
        }
    };

    // ROLE NAME

    const getRoleName = (role) => {
        if (role === "admin") return "You";
        if (role === "assistant") return "AI Assistant";
        return "Patient";
    };

    // MESSAGE STYLE

    const getMessageStyle = (role) => {
        if (role === "admin") {
            return {
                wrapper: "justify-end",
                bubble: "bg-[#183B40] text-white rounded-br-md",
                meta: "text-white/60",
            };
        }

        if (role === "assistant") {
            return {
                wrapper: "justify-start",
                bubble: "bg-[#EDF3F3] text-[#183B40] rounded-bl-md",
                meta: "text-[#829395]",
            };
        }

        return {
            wrapper: "justify-start",
            bubble: "bg-white text-[#183B40] border border-[#E5ECEC] rounded-bl-md",
            meta: "text-[#829395]",
        };
    };

    // TIME

    const formatTime = (date) => {
        if (!date) return "";

        return new Date(date).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <div className="flex h-full min-h-0 flex-col bg-[#F5F8F8]">

            {/* HEADER */}

            <header className="z-10 flex shrink-0 items-center justify-between border-b border-[#E3EBEB] bg-white px-5 py-4 sm:px-7">

                <div className="flex min-w-0 items-center gap-3">

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EAF0F0] text-sm font-semibold text-[#527985]">
                        A
                    </div>

                    <div className="min-w-0">
                        <h2 className="truncate text-sm font-semibold text-[#183B40]">
                            Conversation
                        </h2>

                        <p className="mt-1 flex items-center gap-2 text-xs text-[#829395]">
                            <span className="h-2 w-2 rounded-full bg-[#7FAE98]" />
                            Patient conversation
                        </p>
                    </div>

                </div>

                <LogoutButton />

            </header>

            {/* CHAT BODY */}

            <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">

                <div className="mx-auto flex max-w-4xl flex-col gap-5">

                    {loading && (
                        <div className="flex flex-col items-center justify-center py-20">
                            <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-[#DDE6E7] border-t-[#527985]" />

                            <p className="mt-4 text-sm text-[#829395]">
                                Loading messages...
                            </p>
                        </div>
                    )}

                    {!loading && messages.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-24 text-center">

                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-[#91AEBB] shadow-sm ring-1 ring-[#E5ECEC]">
                                <svg
                                    width="28"
                                    height="28"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
                                </svg>
                            </div>

                            <h3 className="mt-5 text-base font-semibold text-[#183B40]">
                                No messages yet
                            </h3>

                            <p className="mt-2 max-w-xs text-sm leading-6 text-[#829395]">
                                Start the conversation with the patient.
                            </p>

                        </div>
                    )}

                    {!loading && messages.map((message) => {
                        const style = getMessageStyle(message.role);

                        return (
                            <div
                                key={message.id}
                                className={`flex w-full ${style.wrapper}`}
                            >
                                <div className="max-w-[88%] sm:max-w-[75%]">

                                    <div className={`mb-2 flex items-center gap-3 px-1 ${message.role === "admin" ? "justify-end" : "justify-start"}`}>
                                        <span className="text-xs font-semibold text-[#527985]">
                                            {getRoleName(message.role)}
                                        </span>

                                        <span className="text-[11px] text-[#A0ADAF]">
                                            {formatTime(message.created_at)}
                                        </span>
                                    </div>

                                    <div className={`rounded-2xl px-4 py-3 shadow-sm ${style.bubble}`}>
                                        <p className="whitespace-pre-wrap break-words text-sm leading-7">
                                            {message.content ?? message.text ?? ""}
                                        </p>

                                        {message.role === "admin" && (
                                            <div className={`mt-2 text-right text-[10px] ${style.meta}`}>
                                                {message.is_read ? "✓✓ Read" : "✓ Sent"}
                                            </div>
                                        )}
                                    </div>

                                </div>
                            </div>
                        );
                    })}

                    <div ref={messagesEndRef} />

                </div>

            </main>

            {/* ERROR */}

            {error && (
                <div className="mx-4 mb-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600 sm:mx-8">
                    {error}
                </div>
            )}

            {/* INPUT */}

            <form
                onSubmit={sendMessage}
                className="shrink-0 border-t border-[#E3EBEB] bg-white px-4 py-4 sm:px-8"
            >
                <div className="mx-auto flex max-w-4xl items-end gap-3 rounded-2xl border border-[#DDE6E7] bg-[#F8FAFA] p-2 transition focus-within:border-[#91AEBB] focus-within:ring-4 focus-within:ring-[#91AEBB]/10">

                    <textarea
                        value={messageText}
                        onChange={(event) => setMessageText(event.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Write a message..."
                        rows={1}
                        disabled={sending}
                        className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-3 py-3 text-sm leading-6 text-[#183B40] outline-none placeholder:text-[#A5B2B4] disabled:opacity-50"
                    />

                    <button
                        type="submit"
                        disabled={sending || !messageText.trim()}
                        className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-[#183B40] px-5 text-sm font-semibold text-white transition hover:bg-[#28545A] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        {sending ? (
                            "Sending..."
                        ) : (
                            <>
                                Send
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="m22 2-7 20-4-9-9-4Z" />
                                    <path d="M22 2 11 13" />
                                </svg>
                            </>
                        )}
                    </button>

                </div>

                <p className="mx-auto mt-2 max-w-4xl text-[10px] text-[#A0ADAF]">
                    Press Enter to send · Shift + Enter for a new line
                </p>
            </form>

        </div>
    );
}

export default Chat;
