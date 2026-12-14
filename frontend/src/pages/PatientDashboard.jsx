
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

import StatisticsCards from "../components/patient/StatisticsCards";
import NextAppointment from "../components/patient/NextAppointment";
import WelcomeCard from "../components/patient/WelcomeCard";
import AppointmentList from "../components/patient/AppointmentList";
import PatientHeader from "../components/patient/PatientHeader";
import PatientSidebar from "../components/patient/PatientSidebar";
import PatientMobileNav from "../components/patient/PatientMobileNav";
import AppointmentModal from "../components/patient/AppointmentModal";

import {
    formatDate,
    getStatusLabel,
    getStatusStyle,
    getDoctorName,
} from "../utils/patientUtils";

function PatientDashboard() {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeTab, setActiveTab] = useState("overview");
    const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
    const [clinic, setClinic] = useState(null);

    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");

        navigate("/login", { replace: true });
    };

    const loadDashboard = useCallback(async () => {
        try {
            const response = await api.get(
                "/appointments/patient/dashboard/"
            );

            setDashboard(response.data);
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Failed to load your dashboard."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const loadClinic = async () => {
            try {
                const response = await api.get("/auth/me/");
                setClinic(response.data.clinic);
            } catch (error) {
                console.error("CLINIC LOAD ERROR:", error);
            }
        };

        loadClinic();
    }, []);

    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);

    const tabs = [
        { id: "overview", label: "Overview", icon: "⌂" },
        { id: "upcoming", label: "My Appointments", icon: "▣" },
        { id: "history", label: "Visit History", icon: "◷" },
        { id: "cancelled", label: "Cancelled", icon: "×" },
    ];

    const pageTitles = {
        overview: "Your Health Starts Here",
        upcoming: "My Appointments",
        history: "Visit History",
        cancelled: "Cancelled Appointments",
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F5F8F8]">
                <div className="text-center">
                    <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#DDE6E7] border-t-[#183B40]" />
                    <p className="text-sm text-[#829395]">
                        Loading your dashboard...
                    </p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F5F8F8] p-6">
                <div className="w-full max-w-md rounded-3xl border border-[#DDE6E7] bg-white p-8 text-center shadow-sm">
                    <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDF0EF] text-xl font-semibold text-rose-500">
                        !
                    </div>

                    <h2 className="text-lg font-semibold text-[#183B40]">
                        Unable to Load Dashboard
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-[#829395]">
                        {error}
                    </p>

                    <button
                        onClick={() => window.location.reload()}
                        className="mt-6 rounded-xl bg-[#183B40] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#254F55]"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    const patient = dashboard?.patient || {};
    const upcomingAppointments = dashboard?.upcoming_appointments || [];
    const appointmentHistory = dashboard?.appointment_history || [];
    const cancelledAppointments = dashboard?.cancelled_appointments || [];

    const firstName = patient.name?.trim()?.split(" ")[0] || "Patient";

    const currentAppointments =
        activeTab === "upcoming"
            ? upcomingAppointments
            : activeTab === "history"
                ? appointmentHistory
                : cancelledAppointments;

    return (
        <div className="min-h-screen bg-[#F5F8F8] text-[#183B40] lg:flex">

            {/* SIDEBAR */}

            <PatientSidebar
                tabs={tabs}
                activeTab={activeTab}
                onTabChange={setActiveTab}
                patient={patient}
                onOpenChat={() => navigate("/conversations")}
                onLogout={handleLogout}
            />

            {/* MAIN CONTENT */}

            <main className="min-w-0 flex-1 pb-24 lg:pb-8">

                {/* CLINIC INFORMATION */}

                {clinic && (
                    <div className="mx-auto max-w-6xl px-5 pt-5 sm:px-8 lg:px-10">
                        <div className="flex items-center gap-3 rounded-2xl border border-[#DDE6E7] bg-white px-4 py-3 shadow-sm">

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0F5F5] text-lg text-[#91AEBB]">
                                ✦
                            </div>

                            <div className="min-w-0">
                                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#91AEBB]">
                                    Your Clinic
                                </p>

                                <div className="flex flex-wrap items-center gap-x-2">
                                    <h2 className="truncate text-sm font-semibold text-[#183B40]">
                                        {clinic.name}
                                    </h2>

                                    <span className="text-xs text-[#829395]">
                                        / {clinic.slug}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <PatientHeader
                    title={pageTitles[activeTab]}
                    patientName={patient.name}
                />

                <div className="mx-auto max-w-6xl space-y-9 px-5 py-7 sm:px-8 sm:py-9 lg:px-10">

                    {/* OVERVIEW */}

                    {activeTab === "overview" && (
                        <>
                            <WelcomeCard
                                firstName={firstName}
                                onBookAppointment={() =>
                                    setIsAppointmentModalOpen(true)
                                }
                            />

                            <StatisticsCards
                                upcomingCount={upcomingAppointments.length}
                                completedCount={appointmentHistory.length}
                                cancelledCount={cancelledAppointments.length}
                            />

                            <NextAppointment
                                appointments={upcomingAppointments}
                                onBookAppointment={() =>
                                    setIsAppointmentModalOpen(true)
                                }
                                formatDate={formatDate}
                                getDoctorName={getDoctorName}
                                getStatusStyle={getStatusStyle}
                                getStatusLabel={getStatusLabel}
                            />

                            {/* PATIENT INFORMATION */}

                            <section>
                                <div className="mb-5">
                                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#91AEBB]">
                                        Personal details
                                    </p>

                                    <h2 className="text-xl font-semibold tracking-tight text-[#183B40]">
                                        My Information
                                    </h2>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="rounded-2xl border border-[#DDE6E7] bg-white p-5 shadow-sm">
                                        <p className="text-xs font-medium text-[#829395]">
                                            Patient Name
                                        </p>

                                        <p className="mt-2 font-semibold text-[#183B40]">
                                            {patient.name || "Not provided"}
                                        </p>
                                    </div>

                                    <div className="rounded-2xl border border-[#DDE6E7] bg-white p-5 shadow-sm">
                                        <p className="text-xs font-medium text-[#829395]">
                                            Phone Number
                                        </p>

                                        <p className="mt-2 font-semibold text-[#183B40]">
                                            {patient.phone || "Not provided"}
                                        </p>
                                    </div>
                                </div>
                            </section>

                            {/* UPCOMING APPOINTMENTS */}

                            <section>
                                <div className="mb-5 flex items-end justify-between gap-3">
                                    <div>
                                        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#91AEBB]">
                                            Your schedule
                                        </p>

                                        <h2 className="text-xl font-semibold tracking-tight text-[#183B40]">
                                            Upcoming Appointments
                                        </h2>

                                        <p className="mt-1 text-sm text-[#829395]">
                                            Your scheduled clinic visits
                                        </p>
                                    </div>

                                    <button
                                        onClick={() => setActiveTab("upcoming")}
                                        className="shrink-0 text-sm font-semibold text-[#183B40] transition hover:text-[#91AEBB]"
                                    >
                                        View All →
                                    </button>
                                </div>

                                <AppointmentList
                                    appointments={upcomingAppointments}
                                    getDoctorName={getDoctorName}
                                    formatDate={formatDate}
                                    getStatusStyle={getStatusStyle}
                                    getStatusLabel={getStatusLabel}
                                />
                            </section>

                            {/* AI ASSISTANT */}

                            <section className="flex flex-col gap-6 overflow-hidden rounded-3xl border border-[#DDE6E7] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-8">
                                <div className="max-w-lg">
                                    <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#F0F5F5] px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-[#718F9D]">
                                        <span className="h-1.5 w-1.5 rounded-full bg-[#91AEBB]" />
                                        DENTAL CARE AI
                                    </div>

                                    <h2 className="text-xl font-semibold tracking-tight text-[#183B40]">
                                        Your Virtual Assistant
                                    </h2>

                                    <p className="mt-2 text-sm leading-6 text-[#829395]">
                                        Ask questions about your appointments
                                        or let our AI assistant help you find
                                        a convenient time for your visit.
                                    </p>
                                </div>

                                <button
                                    onClick={() => navigate("/conversations")}
                                    className="shrink-0 rounded-xl bg-[#183B40] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#254F55]"
                                >
                                    Open Chat →
                                </button>
                            </section>
                        </>
                    )}

                    {/* UPCOMING APPOINTMENTS TAB */}

                    {activeTab === "upcoming" && (
                        <section>
                            <div className="mb-6">
                                <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#91AEBB]">
                                    Your schedule
                                </p>

                                <h2 className="text-xl font-semibold tracking-tight text-[#183B40]">
                                    Upcoming Appointments
                                </h2>

                                <p className="mt-1 text-sm text-[#829395]">
                                    All your active clinic appointments
                                </p>
                            </div>

                            <AppointmentList
                                appointments={currentAppointments}
                                getDoctorName={getDoctorName}
                                formatDate={formatDate}
                                getStatusStyle={getStatusStyle}
                                getStatusLabel={getStatusLabel}
                            />

                            <button
                                onClick={() => navigate("/conversations")}
                                className="mt-6 rounded-xl bg-[#183B40] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#254F55]"
                            >
                                Book an Appointment →
                            </button>
                        </section>
                    )}

                    {/* VISIT HISTORY TAB */}

                    {activeTab === "history" && (
                        <section>
                            <div className="mb-6">
                                <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#91AEBB]">
                                    Your records
                                </p>

                                <h2 className="text-xl font-semibold tracking-tight text-[#183B40]">
                                    Visit History
                                </h2>

                                <p className="mt-1 text-sm text-[#829395]">
                                    Your previous clinic visits
                                </p>
                            </div>

                            <AppointmentList
                                appointments={currentAppointments}
                                getDoctorName={getDoctorName}
                                formatDate={formatDate}
                                getStatusStyle={getStatusStyle}
                                getStatusLabel={getStatusLabel}
                            />
                        </section>
                    )}

                    {/* CANCELLED APPOINTMENTS TAB */}

                    {activeTab === "cancelled" && (
                        <section>
                            <div className="mb-6">
                                <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#91AEBB]">
                                    Appointment records
                                </p>

                                <h2 className="text-xl font-semibold tracking-tight text-[#183B40]">
                                    Cancelled Appointments
                                </h2>

                                <p className="mt-1 text-sm text-[#829395]">
                                    Appointments that have been cancelled
                                </p>
                            </div>

                            <AppointmentList
                                appointments={currentAppointments}
                                getDoctorName={getDoctorName}
                                formatDate={formatDate}
                                getStatusStyle={getStatusStyle}
                                getStatusLabel={getStatusLabel}
                            />
                        </section>
                    )}
                </div>
            </main>

            {/* MOBILE NAVIGATION */}

            <PatientMobileNav
                tabs={tabs}
                activeTab={activeTab}
                onTabChange={setActiveTab}
                onLogout={handleLogout}
            />

            {/* APPOINTMENT MODAL */}

            {isAppointmentModalOpen && (
                <AppointmentModal
                    onClose={() => setIsAppointmentModalOpen(false)}
                    onBooked={loadDashboard}
                />
            )}
        </div>
    );
}

export default PatientDashboard;
