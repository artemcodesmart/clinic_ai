
import { useEffect, useState } from "react";
import api from "../services/api";

function AdminAppointments() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [doctorFilter, setDoctorFilter] = useState("all");
    const [dateFilter, setDateFilter] = useState("");
    const [sortOrder, setSortOrder] = useState("asc");
    const [updatingId, setUpdatingId] = useState(null);
    const [statusError, setStatusError] = useState("");
    const [doctorsList, setDoctorsList] = useState([]);
    const [editingAppointment, setEditingAppointment] = useState(null);
    const [editError, setEditError] = useState("");
    const [savingEdit, setSavingEdit] = useState(false);

    const doctors = [
        ...new Set(
            appointments
                .map((appointment) => appointment.doctor_name)
                .filter(Boolean)
        ),
    ];

    const filteredAppointments = appointments.filter((appointment) => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
            (appointment.patient_name || "").toLowerCase().includes(search) ||
            (appointment.patient_phone || "").includes(search);

        const matchesStatus =
            statusFilter === "all" ||
            appointment.status === statusFilter;

        const matchesDoctor =
            doctorFilter === "all" ||
            appointment.doctor_name === doctorFilter;

        const matchesDate =
            !dateFilter ||
            appointment.scheduled_at.slice(0, 10) === dateFilter;

        return (
            matchesSearch &&
            matchesStatus &&
            matchesDoctor &&
            matchesDate
        );
    });

    const sortedAppointments = [...filteredAppointments].sort((a, b) => {
        const dateA = new Date(a.scheduled_at);
        const dateB = new Date(b.scheduled_at);

        return sortOrder === "asc"
            ? dateA - dateB
            : dateB - dateA;
    });

    useEffect(() => {
        const loadAppointments = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/appointments/");
                setAppointments(response.data);
            } catch (error) {
                console.error("Appointments error:", error);
                setError("Failed to load appointments");
            } finally {
                setLoading(false);
            }
        };

        loadAppointments();
    }, []);

    useEffect(() => {
        const loadDoctors = async () => {
            try {
                const response = await api.get("/appointments/doctors/");
                setDoctorsList(response.data);
            } catch (error) {
                console.error("Doctors loading error:", error);
            }
        };

        loadDoctors();
    }, []);

    const handleEditClick = (appointment) => {
        setEditingAppointment({
            id: appointment.id,
            scheduled_at: (() => {
                const date = new Date(appointment.scheduled_at);
                date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
                return date.toISOString().slice(0, 16);
            })(),
            doctor: appointment.doctor || "",
            notes: appointment.notes || "",
        });

        setEditError("");
    };

    const handleEditChange = (e) => {
        const { name, value } = e.target;

        setEditingAppointment((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSaveEdit = async () => {
        try {
            setSavingEdit(true);
            setEditError("");

            const appointmentId = editingAppointment.id;

            const payload = {
                scheduled_at: new Date(
                    editingAppointment.scheduled_at
                ).toISOString(),
                doctor: editingAppointment.doctor || null,
                notes: editingAppointment.notes,
            };

            await api.patch(
                `/appointments/${appointmentId}/edit/`,
                payload
            );

            const response = await api.get("/appointments/");
            setAppointments(response.data);

            setEditingAppointment(null);
        } catch (error) {
            console.error("Appointment edit error:", error);

            setEditError(
                error.response?.data?.scheduled_at?.[0] ||
                error.response?.data?.doctor?.[0] ||
                "Failed to save appointment changes."
            );
        } finally {
            setSavingEdit(false);
        }
    };

    const handleStatusChange = async (appointmentId, newStatus) => {
        if (newStatus === "cancelled") {
            const confirmed = window.confirm(
                "Are you sure you want to cancel this appointment?"
            );

            if (!confirmed) return;
        }

        try {
            setStatusError("");
            setUpdatingId(appointmentId);

            await api.patch(
                `/appointments/${appointmentId}/status/`,
                { status: newStatus }
            );

            setAppointments((prevAppointments) =>
                prevAppointments.map((appointment) =>
                    appointment.id === appointmentId
                        ? { ...appointment, status: newStatus }
                        : appointment
                )
            );
        } catch (error) {
            console.error("Status update error:", error);
            setStatusError(
                "Failed to update appointment status. Please try again."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const resetFilters = () => {
        setSearchTerm("");
        setStatusFilter("all");
        setDoctorFilter("all");
        setDateFilter("");
        setSortOrder("asc");
    };

    const inputClass =
        "w-full rounded-xl border border-[#DDE6E7] bg-white px-4 py-3 text-sm text-[#183B40] outline-none transition placeholder:text-[#A0AFB1] focus:border-[#91AEBB] focus:ring-2 focus:ring-[#91AEBB]/20";

    const primaryButton =
        "inline-flex items-center justify-center rounded-xl bg-[#183B40] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#254F55] disabled:cursor-not-allowed disabled:opacity-50";

    const secondaryButton =
        "inline-flex items-center justify-center rounded-xl border border-[#DDE6E7] bg-white px-5 py-3 text-sm font-semibold text-[#183B40] transition hover:bg-[#F0F5F5]";

    const statusStyles = {
        pending: "border-amber-200 bg-amber-50 text-amber-700",
        confirmed: "border-sky-200 bg-sky-50 text-sky-700",
        completed: "border-emerald-200 bg-emerald-50 text-emerald-700",
        cancelled: "border-rose-200 bg-rose-50 text-rose-700",
    };

    const formatDate = (date) =>
        new Date(date).toLocaleString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });

    return (
        <div className="min-h-screen bg-[#F5F8F8] px-4 py-7 text-[#183B40] sm:px-6 lg:px-8">

            <div className="mx-auto max-w-7xl">

                {/* PAGE HEADER */}
                <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#91AEBB]">
                            Clinic Management
                        </p>

                        <h1 className="text-2xl font-semibold tracking-tight text-[#183B40] sm:text-3xl">
                            Appointments
                        </h1>

                        <p className="mt-2 text-sm text-[#829395]">
                            Manage and monitor all clinic appointments.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl border border-[#DDE6E7] bg-white px-4 py-3">
                        <span className="h-2 w-2 rounded-full bg-[#91AEBB]" />
                        <span className="text-sm font-medium text-[#183B40]">
                            {appointments.length} total appointments
                        </span>
                    </div>
                </header>

                {/* STATISTICS */}
                <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {[
                        {
                            label: "Total",
                            value: appointments.length,
                            color: "bg-[#F0F5F5]",
                            text: "text-[#183B40]",
                        },
                        {
                            label: "Pending",
                            value: appointments.filter((a) => a.status === "pending").length,
                            color: "bg-amber-50",
                            text: "text-amber-700",
                        },
                        {
                            label: "Confirmed",
                            value: appointments.filter((a) => a.status === "confirmed").length,
                            color: "bg-sky-50",
                            text: "text-sky-700",
                        },
                        {
                            label: "Completed",
                            value: appointments.filter((a) => a.status === "completed").length,
                            color: "bg-emerald-50",
                            text: "text-emerald-700",
                        },
                    ].map((stat) => (
                        <div
                            key={stat.label}
                            className="rounded-2xl border border-[#DDE6E7] bg-white p-5 shadow-sm"
                        >
                            <p className="text-xs font-medium text-[#829395]">
                                {stat.label}
                            </p>

                            <p className={`mt-3 text-2xl font-semibold ${stat.text}`}>
                                {stat.value}
                            </p>
                        </div>
                    ))}
                </div>

                {/* MAIN CARD */}
                <section className="overflow-hidden rounded-2xl border border-[#DDE6E7] bg-white shadow-sm">

                    {/* CARD HEADER */}
                    <div className="flex flex-col justify-between gap-3 border-b border-[#DDE6E7] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
                        <div>
                            <h2 className="text-base font-semibold text-[#183B40]">
                                All Appointments
                            </h2>

                            <p className="mt-1 text-xs text-[#829395]">
                                Search, filter and manage patient bookings.
                            </p>
                        </div>

                        <span className="text-xs font-medium text-[#829395]">
                            Showing {filteredAppointments.length} of {appointments.length}
                        </span>
                    </div>

                    <div className="space-y-5 p-5 sm:p-6">

                        {/* ERRORS */}
                        {statusError && (
                            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                                {statusError}
                            </div>
                        )}

                        {/* FILTERS */}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">

                            <input
                                type="text"
                                placeholder="Search patient..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className={`${inputClass} xl:col-span-2`}
                            />

                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className={inputClass}
                            >
                                <option value="all">All statuses</option>
                                <option value="pending">Pending</option>
                                <option value="confirmed">Confirmed</option>
                                <option value="completed">Completed</option>
                                <option value="cancelled">Cancelled</option>
                            </select>

                            <select
                                value={doctorFilter}
                                onChange={(e) => setDoctorFilter(e.target.value)}
                                className={inputClass}
                            >
                                <option value="all">All doctors</option>

                                {doctors.map((doctor) => (
                                    <option key={doctor} value={doctor}>
                                        {doctor}
                                    </option>
                                ))}
                            </select>

                            <input
                                type="date"
                                value={dateFilter}
                                onChange={(e) => setDateFilter(e.target.value)}
                                className={inputClass}
                            />

                            <select
                                value={sortOrder}
                                onChange={(e) => setSortOrder(e.target.value)}
                                className={inputClass}
                            >
                                <option value="asc">Nearest first</option>
                                <option value="desc">Latest first</option>
                            </select>
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="text-xs font-semibold text-[#829395] transition hover:text-[#183B40]"
                            >
                                Reset filters ↺
                            </button>
                        </div>

                        {/* EDIT FORM */}
                        {editingAppointment && (
                            <div className="rounded-2xl border border-[#DDE6E7] bg-[#F5F8F8] p-5 sm:p-6">
                                <div className="mb-5 flex items-center justify-between">
                                    <div>
                                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#91AEBB]">
                                            Appointment management
                                        </p>

                                        <h3 className="mt-1 text-lg font-semibold text-[#183B40]">
                                            Edit Appointment
                                        </h3>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingAppointment(null);
                                            setEditError("");
                                        }}
                                        className="flex h-9 w-9 items-center justify-center rounded-xl text-lg text-[#829395] transition hover:bg-white hover:text-[#183B40]"
                                        aria-label="Close edit form"
                                    >
                                        ×
                                    </button>
                                </div>

                                {editError && (
                                    <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                                        {editError}
                                    </div>
                                )}

                                <div className="grid gap-4 md:grid-cols-2">
                                    <div>
                                        <label className="mb-2 block text-xs font-semibold text-[#52696D]">
                                            Date and Time
                                        </label>

                                        <input
                                            type="datetime-local"
                                            name="scheduled_at"
                                            value={editingAppointment.scheduled_at}
                                            onChange={handleEditChange}
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-xs font-semibold text-[#52696D]">
                                            Doctor
                                        </label>

                                        <select
                                            name="doctor"
                                            value={editingAppointment.doctor}
                                            onChange={handleEditChange}
                                            className={inputClass}
                                        >
                                            <option value="">Not assigned</option>

                                            {doctorsList.map((doctor) => (
                                                <option key={doctor.id} value={doctor.id}>
                                                    {doctor.name} — {doctor.specialty}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="mb-2 block text-xs font-semibold text-[#52696D]">
                                            Notes
                                        </label>

                                        <textarea
                                            name="notes"
                                            value={editingAppointment.notes}
                                            onChange={handleEditChange}
                                            rows={3}
                                            placeholder="Add appointment notes..."
                                            className={`${inputClass} resize-y`}
                                        />
                                    </div>
                                </div>

                                <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingAppointment(null);
                                            setEditError("");
                                        }}
                                        className={secondaryButton}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleSaveEdit}
                                        disabled={savingEdit}
                                        className={primaryButton}
                                    >
                                        {savingEdit ? "Saving..." : "Save Changes"}
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* LOADING */}
                        {loading ? (
                            <div className="space-y-3 py-8">
                                {[1, 2, 3, 4].map((item) => (
                                    <div
                                        key={item}
                                        className="h-16 animate-pulse rounded-xl bg-[#F0F5F5]"
                                    />
                                ))}
                            </div>
                        ) : error ? (
                            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-4 text-sm text-rose-700">
                                {error}
                            </div>
                        ) : sortedAppointments.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16 text-center">
                                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F0F5F5] text-2xl text-[#91AEBB]">
                                    ◷
                                </div>

                                <h3 className="font-semibold text-[#183B40]">
                                    No appointments found
                                </h3>

                                <p className="mt-2 max-w-sm text-sm text-[#829395]">
                                    Try changing your filters or search for another patient.
                                </p>

                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="mt-5 text-sm font-semibold text-[#183B40] hover:text-[#91AEBB]"
                                >
                                    Clear filters
                                </button>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[850px] border-collapse text-left">
                                    <thead>
                                        <tr className="border-b border-[#DDE6E7]">
                                            <th className="px-4 py-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#829395]">
                                                Patient
                                            </th>

                                            <th className="px-4 py-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#829395]">
                                                Doctor
                                            </th>

                                            <th className="px-4 py-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#829395]">
                                                Date & Time
                                            </th>

                                            <th className="px-4 py-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#829395]">
                                                Status
                                            </th>

                                            <th className="px-4 py-4 text-right text-[10px] font-semibold uppercase tracking-[0.12em] text-[#829395]">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-[#EDF1F1]">
                                        {sortedAppointments.map((appointment) => (
                                            <tr
                                                key={appointment.id}
                                                className="transition hover:bg-[#FAFCFC]"
                                            >
                                                <td className="px-4 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0F5F5] text-sm font-semibold text-[#668995]">
                                                            {(appointment.patient_name || "U")
                                                                .charAt(0)
                                                                .toUpperCase()}
                                                        </div>

                                                        <div>
                                                            <p className="text-sm font-semibold text-[#183B40]">
                                                                {appointment.patient_name || "Unknown"}
                                                            </p>

                                                            <p className="mt-1 text-xs text-[#829395]">
                                                                {appointment.patient_phone || "No phone"}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-4 py-4">
                                                    <span className="text-sm text-[#52696D]">
                                                        {appointment.doctor_name || "Not assigned"}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-4">
                                                    <p className="text-sm font-medium text-[#183B40]">
                                                        {formatDate(appointment.scheduled_at)}
                                                    </p>
                                                </td>

                                                <td className="px-4 py-4">
                                                    <div className="flex flex-col items-start gap-1.5">
                                                        <select
                                                            className={`rounded-lg border px-3 py-2 text-xs font-semibold outline-none transition focus:ring-2 focus:ring-[#91AEBB]/20 disabled:opacity-50 ${
                                                                statusStyles[appointment.status] ||
                                                                "border-[#DDE6E7] bg-white text-[#52696D]"
                                                            }`}
                                                            value={appointment.status}
                                                            disabled={updatingId === appointment.id}
                                                            onChange={(e) =>
                                                                handleStatusChange(
                                                                    appointment.id,
                                                                    e.target.value
                                                                )
                                                            }
                                                        >
                                                            <option value="pending">Pending</option>
                                                            <option value="confirmed">Confirmed</option>
                                                            <option value="completed">Completed</option>
                                                            <option value="cancelled">Cancelled</option>
                                                        </select>

                                                        {updatingId === appointment.id && (
                                                            <span className="text-[10px] text-[#829395]">
                                                                Saving...
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>

                                                <td className="px-4 py-4 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleEditClick(appointment)}
                                                        className="rounded-lg border border-[#DDE6E7] bg-white px-4 py-2 text-xs font-semibold text-[#183B40] transition hover:border-[#91AEBB] hover:bg-[#F0F5F5]"
                                                    >
                                                        Edit
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}

export default AdminAppointments;
