
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Conversations() {
    const [conversations, setConversations] = useState([]);
    const [loading, setLoading] = useState(true);

    const role = localStorage.getItem("role");
    const navigate = useNavigate();

    useEffect(() => {
        const loadConversations = async () => {
            try {
                const response = await api.get("/conversations/");
                setConversations(response.data);
            } catch (error) {
                console.error("API ERROR:", error);
            } finally {
                setLoading(false);
            }
        };

        loadConversations();
    }, []);

    if (loading) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#F5F8F9] text-[#668995]">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#E1E9EB] border-t-[#123D35]" />
                <p className="text-sm font-medium">
                    Loading your conversations...
                </p>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-[#F5F8F9] px-4 py-8 sm:px-8 lg:px-12">
            <div className="mx-auto max-w-5xl">

                {/* HEADER */}
                <header className="mb-10 flex items-start justify-between gap-4">
                    <div>
                        <span className="text-xs font-bold tracking-[0.2em] text-[#668995]">
                            PATIENT PORTAL
                        </span>

                        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#123D35] sm:text-4xl">
                            My Conversations
                        </h1>

                        <p className="mt-3 max-w-lg text-sm leading-6 text-[#668995]">
                            Chat with the clinic and get answers
                            to your questions.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() =>
                            navigate(
                                role === "admin"
                                    ? "/dashboard"
                                    : "/patient"
                            )
                        }
                        aria-label="Back to dashboard"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E1E9EB] bg-white text-xl text-[#668995] transition hover:bg-[#EAF1F3] hover:text-[#123D35]"
                    >
                        ←
                    </button>
                </header>

                {/* CONTENT */}
                <section className="rounded-3xl border border-[#E1E9EB] bg-white p-5 shadow-sm sm:p-8">

                    <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-lg font-semibold text-[#123D35]">
                            Conversation History
                        </h2>

                        <span className="rounded-full bg-[#EAF1F3] px-4 py-2 text-xs font-semibold text-[#668995]">
                            {conversations.length} conversations
                        </span>
                    </div>

                    {conversations.length === 0 ? (
                        <div className="flex flex-col items-center px-4 py-16 text-center">

                            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF1F3] text-3xl text-[#123D35]">
                                ✉
                            </div>

                            <h2 className="text-xl font-semibold text-[#123D35]">
                                No Conversations Yet
                            </h2>

                            <p className="mt-3 max-w-md text-sm leading-7 text-[#668995]">
                                Your conversation history with the clinic
                                will appear here. Start your first
                                conversation to ask a question or
                                book an appointment.
                            </p>

                            <button
                                type="button"
                                onClick={() => navigate("/chat/new")}
                                className="mt-7 rounded-xl bg-[#123D35] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1B5147]"
                            >
                                Start a Conversation
                            </button>

                        </div>
                    ) : (
                        <div className="divide-y divide-[#E1E9EB]">

                            {conversations.map((conversation) => (
                                <button
                                    type="button"
                                    key={conversation.id}
                                    onClick={() =>
                                        navigate(`/chat/${conversation.id}`)
                                    }
                                    className="group flex w-full items-center gap-4 rounded-xl px-3 py-5 text-left transition hover:bg-[#F5F8F9] sm:px-4"
                                >
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF1F3] text-xl text-[#123D35] transition group-hover:bg-[#123D35] group-hover:text-white">
                                        ✉
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <h3 className="truncate text-sm font-semibold text-[#123D35]">
                                            {conversation.lead_name ||
                                                "Conversation with the clinic"}
                                        </h3>

                                        <p className="mt-1 truncate text-xs text-[#668995]">
                                            {conversation.lead_phone ||
                                                "Contact number not provided"}
                                        </p>
                                    </div>

                                    <span className="shrink-0 text-xl text-[#91AEBB] transition group-hover:translate-x-1 group-hover:text-[#123D35]">
                                        →
                                    </span>
                                </button>
                            ))}

                        </div>
                    )}

                </section>
            </div>
        </main>
    );
}

export default Conversations;
