
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./PatientDashboard.css";

function formatDate(value) {
    if (!value) return "Дата не указана";

    return new Date(value).toLocaleString("ru-RU", {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

function AppointmentList({ appointments }) {
    if (!appointments?.length) {
        return <div className="empty-state">Записей пока нет</div>;
    }

    return (
        <div className="appointment-list">
            {appointments.map((appointment) => (
                <article className="appointment-card" key={appointment.id}>
                    <div className="appointment-date">
                        <span>Дата и время</span>
                        <strong>{formatDate(appointment.scheduled_at)}</strong>
                    </div>

                    <div>
                        <span>Врач</span>
                        <strong>
                            {typeof appointment.doctor === "object"
                                ? appointment.doctor?.name
                                : appointment.doctor_name ||
                                  appointment.doctor ||
                                  "Не указан"}
                        </strong>
                    </div>

                    <span className={`appointment-status ${appointment.status}`}>
                        {appointment.status || "Статус не указан"}
                    </span>
                </article>
            ))}
        </div>
    );
}

function PatientDashboard() {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeTab, setActiveTab] = useState("overview");

    const navigate = useNavigate();

    useEffect(() => {
        async function loadDashboard() {
            try {
                const response = await api.get(
                    "/appointments/patient/dashboard/"
                );
                setDashboard(response.data);
            } catch (err) {
                setError(
                    err.response?.data?.detail ||
                    "Не удалось загрузить личный кабинет."
                );
            } finally {
                setLoading(false);
            }
        }

        loadDashboard();
    }, []);

    if (loading) {
        return <div className="dashboard-loading">Загрузка кабинета...</div>;
    }

    if (error) {
        return <div className="dashboard-error">{error}</div>;
    }

    const patient = dashboard.patient;

    const tabs = [
        { id: "overview", label: "Обзор", icon: "⌂" },
        { id: "upcoming", label: "Мои записи", icon: "▣" },
        { id: "history", label: "История посещений", icon: "◷" },
        { id: "cancelled", label: "Отменённые", icon: "×" },
    ];

    return (
        <div className="patient-layout">
            <aside className="patient-sidebar">
                <div className="patient-brand">
                    <div className="brand-icon">+</div>
                    <span>Dental Care</span>
                </div>

                <div className="sidebar-label">ЛИЧНЫЙ КАБИНЕТ</div>

                <nav className="patient-nav">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            className={
                                activeTab === tab.id ? "nav-item active" : "nav-item"
                            }
                            onClick={() => setActiveTab(tab.id)}
                        >
                            <span>{tab.icon}</span>
                            {tab.label}
                        </button>
                    ))}
                </nav>

                <button
                    className="sidebar-chat-button"
                    onClick={() => navigate("/conversations")}
                >
                    + Записаться на приём
                </button>
            </aside>

            <main className="patient-main">
                <header className="patient-topbar">
                    <div>
                        <span className="topbar-label">Личный кабинет</span>
                        <h1>
                            {activeTab === "overview" && "Добро пожаловать"}
                            {activeTab === "upcoming" && "Мои записи"}
                            {activeTab === "history" && "История посещений"}
                            {activeTab === "cancelled" && "Отменённые записи"}
                        </h1>
                    </div>

                    <div className="patient-avatar">
                        {patient.name?.charAt(0)?.toUpperCase() || "P"}
                    </div>
                </header>

                {activeTab === "overview" && (
                    <>
                        <section className="welcome-card">
                            <div>
                                <span>ВАШЕ ЗДОРОВЬЕ — НАШ ПРИОРИТЕТ</span>
                                <h2>Здравствуйте, {patient.name}!</h2>
                                <p>
                                    Здесь вы можете следить за своими записями
                                    и историей посещений.
                                </p>
                                <button
                                    onClick={() => navigate("/conversations")}
                                >
                                    Записаться на приём
                                </button>
                            </div>
                            <div className="welcome-symbol">✚</div>
                        </section>

                        <section className="patient-info-card">
                            <h2>Мои данные</h2>
                            <div className="patient-info-grid">
                                <div>
                                    <span>Имя</span>
                                    <strong>{patient.name}</strong>
                                </div>
                                <div>
                                    <span>Телефон</span>
                                    <strong>{patient.phone}</strong>
                                </div>
                            </div>
                        </section>

                        <section className="dashboard-section">
                            <div className="section-heading">
                                <h2>Предстоящие записи</h2>
                                <button onClick={() => setActiveTab("upcoming")}>
                                    Все записи →
                                </button>
                            </div>

                            <AppointmentList
                                appointments={dashboard.upcoming_appointments}
                            />
                        </section>
                    </>
                )}

                {activeTab === "upcoming" && (
                    <section className="dashboard-section">
                        <AppointmentList
                            appointments={dashboard.upcoming_appointments}
                        />
                    </section>
                )}

                {activeTab === "history" && (
                    <section className="dashboard-section">
                        <AppointmentList
                            appointments={dashboard.appointment_history}
                        />
                    </section>
                )}

                {activeTab === "cancelled" && (
                    <section className="dashboard-section">
                        <AppointmentList
                            appointments={dashboard.cancelled_appointments}
                        />
                    </section>
                )}
            </main>
        </div>
    );
}

export default PatientDashboard;
