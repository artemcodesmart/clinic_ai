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
            <div className="flex min-h-screen items-center justify-center bg-[#f6f8f7]">
                <div className="text-center">
                    <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#dcebe3] border-t-[#477c69]" />

                    <p className="text-sm text-[#668176]">
                        Loading your dashboard...
                    </p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#f6f8f7] p-6">
                <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
                    <div className="mb-3 text-3xl text-rose-500">
                        !
                    </div>

                    <h2 className="text-lg font-semibold text-[#193b32]">
                        Unable to Load Dashboard
                    </h2>

                    <p className="mt-2 text-sm text-[#84958d]">
                        {error}
                    </p>

                    <button
                        onClick={() => window.location.reload()}
                        className="mt-6 rounded-xl bg-[#477c69] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#356653]"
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
        <div className="min-h-screen bg-[#f6f8f7] text-[#193b32] lg:flex">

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

    {clinic && (
        <div className="mx-auto max-w-6xl px-5 pt-3 sm:px-8 lg:px-10">
            <div className="flex items-center gap-3 rounded-xl border border-[#E5ECEF] bg-white px-4 py-2.5">

                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF0F3] text-[#718F9D]">
                    ✦
                </div>

                <div className="min-w-0">
                    <p className="text-[10px] font-medium uppercase tracking-wider text-[#91AEBB]">
                        Your Clinic
                    </p>

                    <div className="flex flex-wrap items-center gap-x-2">
                        <h2 className="truncate text-sm font-semibold text-[#344B56]">
                            {clinic.name}
                        </h2>

                        <span className="text-xs text-gray-400">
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

                <div className="mx-auto max-w-6xl space-y-8 px-5 py-7 sm:px-8 sm:py-9 lg:px-10">

                    {activeTab === "overview" && (
                        <>
                            {/* WELCOME */}

                            <WelcomeCard
                                firstName={firstName}
                                onBookAppointment={() =>
                                    setIsAppointmentModalOpen(true)
                                }
                            />

                            {/* STATISTICS */}

                            <StatisticsCards
                                upcomingCount={upcomingAppointments.length}
                                completedCount={appointmentHistory.length}
                                cancelledCount={cancelledAppointments.length}
                            />

                            {/* NEXT APPOINTMENT */}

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
                                <div className="mb-4 flex items-center justify-between">
                                    <h2 className="text-lg font-bold">
                                        My Information
                                    </h2>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="rounded-2xl border border-[#e7eeea] bg-white p-5">
                                        <p className="text-xs text-[#91a49a]">
                                            Patient Name
                                        </p>

                                        <p className="mt-2 font-semibold text-[#365b4e]">
                                            {patient.name || "Not provided"}
                                        </p>
                                    </div>

                                    <div className="rounded-2xl border border-[#e7eeea] bg-white p-5">
                                        <p className="text-xs text-[#91a49a]">
                                            Phone Number
                                        </p>

                                        <p className="mt-2 font-semibold text-[#365b4e]">
                                            {patient.phone || "Not provided"}
                                        </p>
                                    </div>
                                </div>
                            </section>

                            {/* UPCOMING APPOINTMENTS */}

                            <section>
                                <div className="mb-5 flex items-center justify-between gap-3">
                                    <div>
                                        <h2 className="text-lg font-bold">
                                            Upcoming Appointments
                                        </h2>

                                        <p className="mt-1 text-sm text-[#91a49a]">
                                            Your scheduled clinic visits
                                        </p>
                                    </div>

                                    <button
                                        onClick={() => setActiveTab("upcoming")}
                                        className="shrink-0 text-sm font-semibold text-[#477c69] hover:text-[#244b3e]"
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

                            <section className="flex flex-col gap-5 rounded-2xl border border-[#e7eeea] bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <div className="mb-2 text-xs font-bold tracking-wider text-[#477c69]">
                                        DENTAL CARE AI
                                    </div>

                                    <h2 className="text-lg font-bold">
                                        Your Virtual Assistant
                                    </h2>

                                    <p className="mt-2 max-w-lg text-sm leading-6 text-[#84958d]">
                                        Ask questions about your appointments
                                        or let our AI assistant help you find
                                        a convenient time for your visit.
                                    </p>
                                </div>

                                <button
                                    onClick={() => navigate("/conversations")}
                                    className="shrink-0 rounded-xl border border-[#b9d5c7] px-5 py-3 text-sm font-semibold text-[#477c69] transition hover:bg-[#edf5f0]"
                                >
                                    Open Chat →
                                </button>
                            </section>
                        </>
                    )}

                    {/* UPCOMING APPOINTMENTS TAB */}

                    {activeTab === "upcoming" && (
                        <section>
                            <div className="mb-5">
                                <h2 className="text-lg font-bold">
                                    Upcoming Appointments
                                </h2>

                                <p className="mt-1 text-sm text-[#91a49a]">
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
                                className="mt-6 rounded-xl bg-[#477c69] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#356653]"
                            >
                                Book an Appointment →
                            </button>
                        </section>
                    )}

                    {/* VISIT HISTORY TAB */}

                    {activeTab === "history" && (
                        <section>
                            <div className="mb-5">
                                <h2 className="text-lg font-bold">
                                    Visit History
                                </h2>

                                <p className="mt-1 text-sm text-[#91a49a]">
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
                            <div className="mb-5">
                                <h2 className="text-lg font-bold">
                                    Cancelled Appointments
                                </h2>

                                <p className="mt-1 text-sm text-[#91a49a]">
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