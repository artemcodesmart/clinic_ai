
import { useEffect, useState } from "react";
import api from "../services/api";

const weekdays = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
];

const emptySchedule = weekdays.map((_, weekday) => ({
    weekday,
    start_time: "09:00",
    end_time: "18:00",
    is_day_off: true,
}));

const inputClass =
    "w-full rounded-xl border border-[#DDE6E7] bg-white px-4 py-3 text-sm text-[#183B40] outline-none transition placeholder:text-[#A0ADAF] focus:border-[#91AEBB] focus:ring-2 focus:ring-[#91AEBB]/20 disabled:bg-[#F5F8F8]";

const primaryButton =
    "inline-flex items-center justify-center rounded-xl bg-[#183B40] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#254F55] disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
    "inline-flex items-center justify-center rounded-xl border border-[#DDE6E7] bg-white px-4 py-2.5 text-sm font-medium text-[#183B40] transition hover:bg-[#F5F8F8]";

function AdminDoctors() {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [name, setName] = useState("");
    const [specialty, setSpecialty] = useState("");
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");

    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [schedule, setSchedule] = useState(emptySchedule);
    const [hoursLoading, setHoursLoading] = useState(false);
    const [hoursSaving, setHoursSaving] = useState(false);
    const [hoursError, setHoursError] = useState("");
    const [hoursSuccess, setHoursSuccess] = useState("");

    const fetchDoctors = async () => {
        try {
            setError("");

            const response = await api.get("/appointments/doctors/");
            const data = response.data;

            setDoctors(
                Array.isArray(data)
                    ? data
                    : data.results ?? data.doctors ?? []
            );
        } catch (err) {
            console.error("Error loading doctors:", err);
            setError("Could not load doctors.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDoctors();
    }, []);

    const handleAddDoctor = async (e) => {
        e.preventDefault();

        if (!name.trim()) {
            setFormError("Doctor name is required.");
            return;
        }

        try {
            setSaving(true);
            setFormError("");

            const response = await api.post("/appointments/doctors/", {
                name: name.trim(),
                specialty: specialty.trim(),
            });

            setDoctors((prev) => [...prev, response.data]);

            setName("");
            setSpecialty("");
            setIsModalOpen(false);
        } catch (err) {
            console.error("Error creating doctor:", err);

            const data = err.response?.data;

            setFormError(
                data?.detail ||
                data?.name?.[0] ||
                "Could not create doctor. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const openWorkingHours = async (doctor) => {
        setSelectedDoctor(doctor);
        setHoursError("");
        setHoursSuccess("");
        setHoursLoading(true);
        setSchedule(emptySchedule.map((day) => ({ ...day })));

        try {
            const response = await api.get(
                `/appointments/doctors/${doctor.id}/working-hours/`
            );

            setSchedule(
                response.data.map((day) => ({
                    ...day,
                    start_time: day.start_time?.slice(0, 5) || "09:00",
                    end_time: day.end_time?.slice(0, 5) || "18:00",
                }))
            );
        } catch (err) {
            console.error("Error loading working hours:", err);
            setHoursError("Could not load working hours.");
        } finally {
            setHoursLoading(false);
        }
    };

    const closeWorkingHours = () => {
        setSelectedDoctor(null);
        setHoursError("");
        setHoursSuccess("");
    };

    const updateSchedule = (weekday, field, value) => {
        setSchedule((prev) =>
            prev.map((day) =>
                day.weekday === weekday
                    ? { ...day, [field]: value }
                    : day
            )
        );
    };

    const handleSaveWorkingHours = async () => {
        setHoursError("");
        setHoursSuccess("");

        for (const day of schedule) {
            if (!day.is_day_off) {
                if (!day.start_time || !day.end_time) {
                    setHoursError(
                        `Please enter working hours for ${weekdays[day.weekday]}.`
                    );
                    return;
                }

                if (day.start_time >= day.end_time) {
                    setHoursError(
                        `End time must be later than start time on ${weekdays[day.weekday]}.`
                    );
                    return;
                }
            }
        }

        try {
            setHoursSaving(true);

            const payload = schedule.map((day) => ({
                weekday: day.weekday,
                start_time: day.is_day_off ? null : day.start_time,
                end_time: day.is_day_off ? null : day.end_time,
                is_day_off: day.is_day_off,
            }));

            await api.put(
                `/appointments/doctors/${selectedDoctor.id}/working-hours/`,
                payload
            );

            setHoursSuccess("Working hours saved successfully.");
        } catch (err) {
            console.error("Error saving working hours:", err);

            const data = err.response?.data;

            setHoursError(
                data?.detail ||
                "Could not save working hours. Please try again."
            );
        } finally {
            setHoursSaving(false);
        }
    };

    return (
        <div className="min-h-full bg-[#F5F8F8] p-4 sm:p-6 lg:p-8">

            {/* Page header */}
            <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#91AEBB]">
                        Clinic management
                    </p>

                    <h1 className="text-2xl font-semibold tracking-tight text-[#183B40] sm:text-3xl">
                        Doctors
                    </h1>

                    <p className="mt-2 text-sm text-[#829395]">
                        Manage your medical team and working schedules.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        setFormError("");
                        setIsModalOpen(true);
                    }}
                    className={primaryButton}
                >
                    <span className="mr-2 text-lg">+</span>
                    Add doctor
                </button>
            </div>

            {/* Doctors card */}
            <div className="overflow-hidden rounded-2xl border border-[#DDE6E7] bg-white shadow-[0_4px_24px_rgba(24,59,64,0.03)]">

                <div className="flex items-center justify-between border-b border-[#EDF1F1] px-5 py-5 sm:px-6">
                    <div>
                        <h2 className="font-semibold text-[#183B40]">
                            Medical team
                        </h2>
                        <p className="mt-1 text-xs text-[#829395]">
                            {doctors.length} registered doctors
                        </p>
                    </div>

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0F5F5] text-[#183B40]">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            className="h-5 w-5"
                        >
                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <path d="M20 8v6M23 11h-6" />
                        </svg>
                    </div>
                </div>

                {loading ? (
                    <div className="space-y-4 p-6">
                        {[1, 2, 3].map((item) => (
                            <div
                                key={item}
                                className="h-16 animate-pulse rounded-xl bg-[#F3F6F6]"
                            />
                        ))}
                    </div>
                ) : error ? (
                    <div className="p-8 text-center">
                        <p className="mb-4 text-sm text-red-500">{error}</p>
                        <button
                            onClick={fetchDoctors}
                            className={secondaryButton}
                        >
                            Try again
                        </button>
                    </div>
                ) : doctors.length === 0 ? (
                    <div className="px-6 py-16 text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F0F5F5] text-[#91AEBB]">
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                className="h-7 w-7"
                            >
                                <circle cx="9" cy="7" r="4" />
                                <path d="M2 21v-2a7 7 0 0 1 14 0v2M19 8v6M22 11h-6" />
                            </svg>
                        </div>

                        <h3 className="font-semibold text-[#183B40]">
                            No doctors yet
                        </h3>

                        <p className="mt-2 text-sm text-[#829395]">
                            Add your first doctor to manage the clinic schedule.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[600px] text-left">
                            <thead className="bg-[#F8FAFA]">
                                <tr className="text-[11px] font-semibold uppercase tracking-wider text-[#829395]">
                                    <th className="px-6 py-4">Doctor</th>
                                    <th className="px-6 py-4">Specialty</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4 text-right">Schedule</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#EDF1F1]">
                                {doctors.map((doctor) => (
                                    <tr
                                        key={doctor.id}
                                        className="transition hover:bg-[#FAFCFC]"
                                    >
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF1F2] text-sm font-semibold text-[#183B40]">
                                                    {doctor.name?.charAt(0)?.toUpperCase() || "D"}
                                                </div>

                                                <span className="font-medium text-[#183B40]">
                                                    {doctor.name}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="px-6 py-5 text-sm text-[#829395]">
                                            {doctor.specialty || "Not specified"}
                                        </td>

                                        <td className="px-6 py-5">
                                            <span className="inline-flex items-center gap-2 rounded-full bg-[#EDF5F1] px-3 py-1.5 text-xs font-medium text-[#477B65]">
                                                <span className="h-1.5 w-1.5 rounded-full bg-[#65A486]" />
                                                Active
                                            </span>
                                        </td>

                                        <td className="px-6 py-5 text-right">
                                            <button
                                                type="button"
                                                onClick={() => openWorkingHours(doctor)}
                                                className="rounded-lg border border-[#DDE6E7] px-3 py-2 text-xs font-medium text-[#183B40] transition hover:border-[#91AEBB] hover:bg-[#F0F5F5]"
                                            >
                                                Working hours
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Add doctor modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#102B2E]/50 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-2xl border border-[#DDE6E7] bg-white p-6 shadow-2xl sm:p-8">

                        <div className="mb-7 flex items-start justify-between">
                            <div>
                                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#91AEBB]">
                                    Medical team
                                </p>
                                <h2 className="text-xl font-semibold text-[#183B40]">
                                    Add new doctor
                                </h2>
                                <p className="mt-1 text-sm text-[#829395]">
                                    Enter the doctor's information.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="flex h-9 w-9 items-center justify-center rounded-lg text-xl text-[#829395] transition hover:bg-[#F0F5F5] hover:text-[#183B40]"
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleAddDoctor} className="space-y-5">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-[#183B40]">
                                    Doctor name
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Enter doctor name"
                                    className={inputClass}
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-[#183B40]">
                                    Specialty
                                </label>
                                <input
                                    type="text"
                                    value={specialty}
                                    onChange={(e) => setSpecialty(e.target.value)}
                                    placeholder="e.g. Dentist, Orthodontist"
                                    className={inputClass}
                                />
                            </div>

                            {formError && (
                                <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                                    {formError}
                                </p>
                            )}

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className={`${secondaryButton} flex-1`}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className={`${primaryButton} flex-1`}
                                >
                                    {saving ? "Saving..." : "Save doctor"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Working hours modal */}
            {selectedDoctor && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#102B2E]/50 p-4 backdrop-blur-sm">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#DDE6E7] bg-white p-5 shadow-2xl sm:p-8">

                        <div className="mb-7 flex items-start justify-between">
                            <div>
                                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#91AEBB]">
                                    Schedule management
                                </p>

                                <h2 className="text-xl font-semibold text-[#183B40]">
                                    Working hours
                                </h2>

                                <p className="mt-1 text-sm text-[#829395]">
                                    {selectedDoctor.name}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeWorkingHours}
                                className="flex h-9 w-9 items-center justify-center rounded-lg text-xl text-[#829395] transition hover:bg-[#F0F5F5] hover:text-[#183B40]"
                            >
                                &times;
                            </button>
                        </div>

                        {hoursLoading ? (
                            <div className="space-y-3 py-4">
                                {[1, 2, 3, 4, 5, 6, 7].map((item) => (
                                    <div
                                        key={item}
                                        className="h-16 animate-pulse rounded-xl bg-[#F3F6F6]"
                                    />
                                ))}
                            </div>
                        ) : (
                            <>
                                <div className="mb-5 grid grid-cols-1 gap-3">
                                    {schedule.map((day) => (
                                        <div
                                            key={day.weekday}
                                            className={`grid grid-cols-1 items-center gap-3 rounded-xl border p-3 transition sm:grid-cols-[1fr_110px_110px_100px] ${
                                                day.is_day_off
                                                    ? "border-[#EDF1F1] bg-[#FAFCFC]"
                                                    : "border-[#DDE6E7] bg-white"
                                            }`}
                                        >
                                            <span className="text-sm font-medium text-[#183B40]">
                                                {weekdays[day.weekday]}
                                            </span>

                                            <input
                                                type="time"
                                                value={day.start_time || ""}
                                                disabled={day.is_day_off}
                                                onChange={(e) =>
                                                    updateSchedule(
                                                        day.weekday,
                                                        "start_time",
                                                        e.target.value
                                                    )
                                                }
                                                className={inputClass}
                                            />

                                            <input
                                                type="time"
                                                value={day.end_time || ""}
                                                disabled={day.is_day_off}
                                                onChange={(e) =>
                                                    updateSchedule(
                                                        day.weekday,
                                                        "end_time",
                                                        e.target.value
                                                    )
                                                }
                                                className={inputClass}
                                            />

                                            <label className="flex cursor-pointer items-center gap-2 text-sm text-[#829395]">
                                                <input
                                                    type="checkbox"
                                                    checked={day.is_day_off}
                                                    onChange={(e) =>
                                                        updateSchedule(
                                                            day.weekday,
                                                            "is_day_off",
                                                            e.target.checked
                                                        )
                                                    }
                                                    className="h-4 w-4 accent-[#183B40]"
                                                />
                                                Day off
                                            </label>
                                        </div>
                                    ))}
                                </div>

                                {hoursError && (
                                    <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                                        {hoursError}
                                    </p>
                                )}

                                {hoursSuccess && (
                                    <p className="mb-4 rounded-xl bg-[#EDF5F1] px-4 py-3 text-sm text-[#477B65]">
                                        {hoursSuccess}
                                    </p>
                                )}

                                <div className="flex flex-col-reverse gap-3 border-t border-[#EDF1F1] pt-5 sm:flex-row sm:justify-end">
                                    <button
                                        type="button"
                                        onClick={closeWorkingHours}
                                        className={secondaryButton}
                                    >
                                        Close
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleSaveWorkingHours}
                                        disabled={hoursSaving}
                                        className={primaryButton}
                                    >
                                        {hoursSaving ? "Saving..." : "Save schedule"}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminDoctors;
