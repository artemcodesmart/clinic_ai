
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Conversations.css";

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
            <div className="conversations-loading">
                <div className="loading-spinner" />
                <p>Loading your conversations...</p>
            </div>
        );
    }

    return (
        <main className="conversations-page">
            <div className="conversations-container">

                <header className="conversations-header">
                    <div>
                        <span className="conversations-eyebrow">
                            PATIENT PORTAL
                        </span>

                        <h1>My Conversations</h1>

                        <p>
                            Chat with the clinic and get answers
                            to your questions.
                        </p>
                    </div>

                    <button
                        className="chat-back-button"
                        onClick={() =>
                            navigate(
                                role === "admin"
                                    ? "/dashboard"
                                    : "/patient"
                            )
                        }
                        aria-label="Back to dashboard"
                    >
                        ←
                    </button>
                </header>

                <section className="conversations-content">

                    <div className="conversations-section-header">
                        <h2>Conversation History</h2>

                        <span className="conversations-count">
                            {conversations.length} conversations
                        </span>
                    </div>

                    {conversations.length === 0 ? (
                        <div className="empty-conversations">
                            <div className="empty-chat-icon">
                                <span>✉</span>
                            </div>

                            <h2>No Conversations Yet</h2>

                            <p>
                                Your conversation history with the clinic
                                will appear here. Start your first
                                conversation to ask a question or
                                book an appointment.
                            </p>

                            <button
                                className="start-chat-button"
                                onClick={() => navigate("/chat/new")}
                            >
                                Start a Conversation
                            </button>
                        </div>
                    ) : (
                        <div className="conversations-list">
                            {conversations.map((conversation) => (
                                <button
                                    className="conversation-card"
                                    key={conversation.id}
                                    onClick={() =>
                                        navigate(`/chat/${conversation.id}`)
                                    }
                                >
                                    <div className="conversation-icon">
                                        <span>✉</span>
                                    </div>

                                    <div className="conversation-info">
                                        <h3>
                                            {conversation.lead_name ||
                                                "Conversation with the clinic"}
                                        </h3>

                                        <p>
                                            {conversation.lead_phone ||
                                                "Contact number not provided"}
                                        </p>
                                    </div>

                                    <div className="conversation-arrow">
                                        →
                                    </div>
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
