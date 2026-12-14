
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import AdminChat from "./AdminChat";


function AdminConversations() {
    const { conversationId } = useParams();
    const navigate = useNavigate();

    const [conversations, setConversations] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadConversations = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/conversations/");

                setConversations(response.data);
            } catch (error) {
                console.error("Conversations error:", error);
                setError("Unable to load conversations.");
            } finally {
                setLoading(false);
            }
        };

        loadConversations();
    }, []);

    const filteredConversations = useMemo(() => {
        const value = search.trim().toLowerCase();

        if (!value) return conversations;

        return conversations.filter((conversation) => {
            const name = (conversation.lead_name || "").toLowerCase();
            const phone = (conversation.lead_phone || "").toLowerCase();

            return name.includes(value) || phone.includes(value);
        });
    }, [conversations, search]);

    const openConversation = (id) => {
        navigate(`/admin/conversations/${id}`);
    };

    const backToConversations = () => {
        navigate("/admin/conversations");
    };

    return (
        <div className="flex h-screen overflow-hidden bg-[#F5F8F8] text-[#183B40]">

            {/* SIDEBAR */}

            <aside
                className={`
                    flex w-full flex-col border-r border-[#E3EBEB] bg-white
                    lg:w-[360px] lg:shrink-0
                    ${conversationId ? "hidden lg:flex" : "flex"}
                `}
            >
                {/* HEADER */}

                <div className="border-b border-[#EAF0F0] px-6 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[2px] text-[#91AEBB]">
                                CLINICFLOW
                            </p>

                            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#183B40]">
                                Messages
                            </h1>

                            <p className="mt-1 text-sm text-[#829395]">
                                {conversations.length} conversations
                            </p>
                        </div>

                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F0F5F5] text-[#527985]">
                            <svg
                                width="21"
                                height="21"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* SEARCH */}

                <div className="px-5 py-5">
                    <div className="flex items-center gap-3 rounded-xl border border-[#E2EAEA] bg-[#F8FAFA] px-4 transition focus-within:border-[#91AEBB] focus-within:ring-4 focus-within:ring-[#91AEBB]/10">
                        <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#91AEBB"
                            strokeWidth="2"
                            strokeLinecap="round"
                        >
                            <circle cx="11" cy="11" r="8" />
                            <path d="m21 21-4.3-4.3" />
                        </svg>

                        <input
                            type="text"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search patients..."
                            className="h-12 w-full bg-transparent text-sm text-[#183B40] outline-none placeholder:text-[#A5B2B4]"
                        />

                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                className="text-lg text-[#91AEBB] hover:text-[#183B40]"
                            >
                                ×
                            </button>
                        )}
                    </div>
                </div>

                {/* LIST LABEL */}

                <div className="px-6 pb-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[1.5px] text-[#A0ADAF]">
                        All conversations
                    </p>
                </div>

                {/* ERROR */}

                {error && (
                    <div className="mx-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                        {error}
                    </div>
                )}

                {/* LOADING */}

                {loading && (
                    <div className="space-y-3 px-5">
                        {[1, 2, 3, 4].map((item) => (
                            <div key={item} className="flex animate-pulse items-center gap-3 py-3">
                                <div className="h-12 w-12 rounded-full bg-[#EDF2F2]" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-3 w-2/3 rounded bg-[#EDF2F2]" />
                                    <div className="h-3 w-1/2 rounded bg-[#F1F4F4]" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* EMPTY */}

                {!loading && filteredConversations.length === 0 && (
                    <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F0F5F5] text-[#91AEBB]">
                            <svg
                                width="25"
                                height="25"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
                            </svg>
                        </div>

                        <h3 className="mt-5 font-semibold text-[#183B40]">
                            {search ? "No patients found" : "No conversations yet"}
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-[#829395]">
                            {search
                                ? "Try searching with another name or phone number."
                                : "Patient conversations will appear here."}
                        </p>
                    </div>
                )}

                {/* CONVERSATION LIST */}

                {!loading && filteredConversations.length > 0 && (
                    <div className="flex-1 overflow-y-auto px-3 pb-4">
                        {filteredConversations.map((conversation) => {
                            const isActive =
                                String(conversation.id) === String(conversationId);

                            const patientName =
                                conversation.lead_name || "Unnamed patient";

                            const patientPhone =
                                conversation.lead_phone || "No phone number";

                            return (
                                <button
                                    key={conversation.id}
                                    type="button"
                                    onClick={() => openConversation(conversation.id)}
                                    className={`
                                        mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-4
                                        text-left transition duration-150
                                        ${isActive
                                            ? "bg-[#EDF3F3]"
                                            : "hover:bg-[#F7F9F9]"
                                        }
                                    `}
                                >
                                    <div className={`
                                        flex h-12 w-12 shrink-0 items-center justify-center
                                        rounded-full text-base font-semibold
                                        ${isActive
                                            ? "bg-[#183B40] text-white"
                                            : "bg-[#EAF0F0] text-[#527985]"
                                        }
                                    `}>
                                        {patientName.charAt(0).toUpperCase()}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center justify-between gap-2">
                                            <h3 className="truncate text-sm font-semibold text-[#183B40]">
                                                {patientName}
                                            </h3>
                                        </div>

                                        <p className="mt-1 truncate text-xs text-[#829395]">
                                            {patientPhone}
                                        </p>
                                    </div>

                                    {isActive && (
                                        <div className="h-2 w-2 shrink-0 rounded-full bg-[#91AEBB]" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                )}
            </aside>

            {/* CHAT */}

            <main
                className={`
                    min-w-0 flex-1
                    ${conversationId ? "flex" : "hidden lg:flex"}
                `}
            >
                {conversationId ? (
                    <div className="flex min-w-0 flex-1 flex-col">
                        <button
                            type="button"
                            onClick={backToConversations}
                            className="flex items-center gap-2 border-b border-[#E3EBEB] bg-white px-5 py-4 text-sm font-medium text-[#527985] transition hover:text-[#183B40] lg:hidden"
                        >
                            <span>←</span>
                            Conversations
                        </button>

                        <div className="min-h-0 flex-1">
                            <AdminChat />
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                        <div className="flex h-20 w-20 items-center justify-center rounded-[26px] bg-white text-[#91AEBB] shadow-sm ring-1 ring-[#E5ECEC]">
                            <svg
                                width="34"
                                height="34"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
                            </svg>
                        </div>

                        <h2 className="mt-7 text-xl font-semibold tracking-tight text-[#183B40]">
                            Your conversations
                        </h2>

                        <p className="mt-3 max-w-sm text-sm leading-7 text-[#829395]">
                            Select a patient from the sidebar to view messages and continue the conversation.
                        </p>
                    </div>
                )}
            </main>
        </div>
    );
}

export default AdminConversations;
