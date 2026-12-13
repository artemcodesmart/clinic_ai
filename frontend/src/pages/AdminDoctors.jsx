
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

function AdminDoctors() {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [name, setName] = useState("");
    const [specialty, setSpecialty] = useState("");
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");

    // Working hours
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
        <div className="p-6">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Doctors
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Manage your clinic doctors.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        setFormError("");
                        setIsModalOpen(true);
                    }}
                    className="rounded-lg bg-emerald-600 px-5 py-3 font-medium text-white transition hover:bg-emerald-700"
                >
                    + Add Doctor
                </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                {loading ? (
                    <p className="p-6 text-gray-500">Loading doctors...</p>
                ) : error ? (
                    <div className="p-6">
                        <p className="mb-3 text-red-500">{error}</p>
                        <button
                            onClick={fetchDoctors}
                            className="text-emerald-700 underline"
                        >
                            Try again
                        </button>
                    </div>
                ) : doctors.length === 0 ? (
                    <p className="p-6 text-gray-500">No doctors found.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-sm text-gray-500">
                                <tr>
                                    <th className="px-6 py-4">Name</th>
                                    <th className="px-6 py-4">Specialty</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Schedule</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {doctors.map((doctor) => (
                                    <tr key={doctor.id}>
                                        <td className="px-6 py-4 font-medium text-gray-800">
                                            {doctor.name}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">
                                            {doctor.specialty || "Not specified"}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
                                                Active
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <button
                                                type="button"
                                                onClick={() => openWorkingHours(doctor)}
                                                className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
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
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                        <div className="mb-6 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-gray-800">
                                Add New Doctor
                            </h2>

                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="text-2xl text-gray-400 hover:text-gray-700"
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleAddDoctor}>
                            <div className="mb-4">
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Doctor Name
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Enter doctor name"
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-500"
                                    required
                                />
                            </div>

                            <div className="mb-5">
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Specialty
                                </label>
                                <input
                                    type="text"
                                    value={specialty}
                                    onChange={(e) => setSpecialty(e.target.value)}
                                    placeholder="Enter specialty"
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-500"
                                />
                            </div>

                            {formError && (
                                <p className="mb-4 text-sm text-red-600">
                                    {formError}
                                </p>
                            )}

                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-lg bg-emerald-600 px-5 py-2 font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                                >
                                    {saving ? "Saving..." : "Save Doctor"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Working hours modal */}
            {selectedDoctor && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">
                                    Working Hours
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    {selectedDoctor.name}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeWorkingHours}
                                className="text-2xl text-gray-400 hover:text-gray-700"
                            >
                                &times;
                            </button>
                        </div>

                        {hoursLoading ? (
                            <p className="py-8 text-center text-gray-500">
                                Loading schedule...
                            </p>
                        ) : (
                            <>
                                <div className="space-y-3">
                                    {schedule.map((day) => (
                                        <div
                                            key={day.weekday}
                                            className="grid grid-cols-1 items-center gap-3 rounded-xl border border-gray-200 p-3 sm:grid-cols-[1fr_110px_110px_100px]"
                                        >
                                            <span className="font-medium text-gray-700">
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
                                                className="w-full rounded-lg border border-gray-300 px-2 py-2 text-sm disabled:bg-gray-100"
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
                                                className="w-full rounded-lg border border-gray-300 px-2 py-2 text-sm disabled:bg-gray-100"
                                            />

                                            <label className="flex items-center gap-2 text-sm text-gray-600">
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
                                                    className="h-4 w-4 accent-emerald-600"
                                                />
                                                Day off
                                            </label>
                                        </div>
                                    ))}
                                </div>

                                {hoursError && (
                                    <p className="mt-4 text-sm text-red-600">
                                        {hoursError}
                                    </p>
                                )}

                                {hoursSuccess && (
                                    <p className="mt-4 text-sm text-emerald-700">
                                        {hoursSuccess}
                                    </p>
                                )}

                                <div className="mt-6 flex justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={closeWorkingHours}
                                        className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50"
                                    >
                                        Close
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleSaveWorkingHours}
                                        disabled={hoursSaving}
                                        className="rounded-lg bg-emerald-600 px-5 py-2 font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                                    >
                                        {hoursSaving ? "Saving..." : "Save Schedule"}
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
