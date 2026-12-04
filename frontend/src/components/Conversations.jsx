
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
                <p>Загружаем ваши диалоги...</p>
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
                        <h1>Мои диалоги</h1>
                        <p>
                            Общайтесь с клиникой и получайте ответы
                            на свои вопросы.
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
    aria-label="Вернуться в кабинет"
>
    ←
</button>
                </header>

                <section className="conversations-content">

                    <div className="conversations-section-header">
                        <h2>История обращений</h2>
                        <span className="conversations-count">
                            {conversations.length} диалогов
                        </span>
                    </div>

                    {conversations.length === 0 ? (
                        <div className="empty-conversations">
                            <div className="empty-chat-icon">
                                <span>✉</span>
                            </div>

                            <h2>Пока нет диалогов</h2>

                            <p>
                                Здесь появится история вашего общения
                                с клиникой. Начните первый диалог,
                                чтобы задать вопрос или записаться на приём.
                            </p>

                            <button
                                className="start-chat-button"
                                onClick={() => navigate("/chat/new")}
                            >
                                Начать общение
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
                                                "Диалог с клиникой"}
                                        </h3>

                                        <p>
                                            {conversation.lead_phone ||
                                                "Контактный номер не указан"}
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
