
import { useEffect, useState } from "react";
import api from "../../services/api";

function AppointmentModal({ onClose, onBooked }) {
    const [doctors, setDoctors] = useState([]);
    const [selectedDoctor, setSelectedDoctor] = useState("");
    const [loadingDoctors, setLoadingDoctors] = useState(true);

    const [selectedDate, setSelectedDate] = useState("");
    const [slots, setSlots] = useState([]);
    const [selectedSlot, setSelectedSlot] = useState("");
    const [loadingSlots, setLoadingSlots] = useState(false);

    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [bookingSuccess, setBookingSuccess] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const fetchDoctors = async () => {
            try {
                setLoadingDoctors(true);
                setError("");

                const response = await api.get("/appointments/doctors/");
                const data = response.data;

                const doctorsData = Array.isArray(data)
                    ? data
                    : data.results ?? data.doctors ?? [];

                if (isMounted) {
                    setDoctors(doctorsData);
                }
            } catch {
                if (isMounted) {
                    setError("Failed to load dentists.");
                }
            } finally {
                if (isMounted) {
                    setLoadingDoctors(false);
                }
            }
        };

        fetchDoctors();

        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        const handleEscape = (event) => {
            if (event.key === "Escape" && !submitting) {
                onClose();
            }
        };

        window.addEventListener("keydown", handleEscape);

        return () => {
            window.removeEventListener("keydown", handleEscape);
        };
    }, [onClose, submitting]);

    useEffect(() => {
        if (!selectedDoctor || !selectedDate) {
            setSlots([]);
            setSelectedSlot("");
            return;
        }

        let isMounted = true;

        const fetchSlots = async () => {
            try {
                setLoadingSlots(true);
                setError("");
                setSelectedSlot("");

                const response = await api.get(
                    "/appointments/patient/available-slots/",
                    {
                        params: {
                            doctor_id: selectedDoctor,
                            date: selectedDate,
                        },
                    }
                );

                const data = response.data;

                const slotsData = Array.isArray(data)
                    ? data
                    : data.results ?? data.slots ?? [];

                if (isMounted) {
                    setSlots(slotsData);
                }
            } catch {
                if (isMounted) {
                    setError("Failed to load available time slots.");
                    setSlots([]);
                }
            } finally {
                if (isMounted) {
                    setLoadingSlots(false);
                }
            }
        };

        fetchSlots();

        return () => {
            isMounted = false;
        };
    }, [selectedDoctor, selectedDate]);

    const handleBooking = async () => {
        if (!selectedDoctor || !selectedDate || !selectedSlot) {
            setError("Please select a dentist, date, and time.");
            return;
        }

        try {
            setSubmitting(true);
            setError("");

            const idempotencyKey =
                typeof crypto !== "undefined" && crypto.randomUUID
                    ? crypto.randomUUID()
                    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

            const slot = slots.find((item) => {
                const slotTime =
                    typeof item === "string"
                        ? item
                        : item.start_time ?? item.time;

                return slotTime === selectedSlot;
            });

            await api.post("/appointments/patient/book/", {
                doctor_id: selectedDoctor,
                date: selectedDate,
                start_time: selectedSlot,
                duration_minutes: slot?.duration_minutes ?? 30,
                idempotency_key: idempotencyKey,
            });

            setBookingSuccess(true);

            if (onBooked) {
                await onBooked();
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Failed to book the appointment. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const getSlotTime = (slot) =>
        typeof slot === "string"
            ? slot
            : slot.start_time ?? slot.time ?? "";

    const getDoctorName = (doctor) =>
        doctor.name ?? doctor.full_name ?? "Dentist";

    return (
        <div
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-3 sm:items-center sm:p-4"
            onMouseDown={(event) => {
                if (
                    event.target === event.currentTarget &&
                    !submitting
                ) {
                    onClose();
                }
            }}
        >
            <div className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-lg flex-col overflow-y-auto rounded-2xl bg-white p-4 shadow-xl sm:p-6">

                <div className="mb-5 flex shrink-0 items-center justify-between sm:mb-6">
                    <h2 className="text-xl font-semibold text-gray-900">
                        Book an Appointment
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        aria-label="Close"
                        className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800 disabled:opacity-50"
                    >
                        <span
                            aria-hidden="true"
                            className="text-2xl leading-none"
                        >
                            &times;
                        </span>
                    </button>
                </div>

                {bookingSuccess ? (
                    <div className="py-6 text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl text-green-600">
                            ✓
                        </div>

                        <h3 className="mb-2 text-lg font-semibold text-gray-900">
                            Appointment Booked!
                        </h3>

                        <p className="mb-6 text-sm text-gray-600">
                            Your appointment is pending clinic confirmation.
                        </p>

                        <button
                            type="button"
                            onClick={onClose}
                            className="w-full rounded-xl bg-emerald-600 px-4 py-3 font-medium text-white transition hover:bg-emerald-700"
                        >
                            Close
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="min-h-0 space-y-5">

                            <div>
                                <label
                                    htmlFor="appointment-doctor"
                                    className="mb-2 block text-sm font-medium text-gray-700"
                                >
                                    Dentist
                                </label>

                                <select
                                    id="appointment-doctor"
                                    value={selectedDoctor}
                                    onChange={(event) => {
                                        setSelectedDoctor(event.target.value);
                                        setError("");
                                    }}
                                    disabled={loadingDoctors || submitting}
                                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:bg-gray-100"
                                >
                                    <option value="">
                                        {loadingDoctors
                                            ? "Loading dentists..."
                                            : "Select a dentist"}
                                    </option>

                                    {doctors.map((doctor) => (
                                        <option
                                            key={doctor.id}
                                            value={doctor.id}
                                        >
                                            {getDoctorName(doctor)}
                                            {doctor.specialty
                                                ? ` — ${doctor.specialty}`
                                                : ""}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label
                                    htmlFor="appointment-date"
                                    className="mb-2 block text-sm font-medium text-gray-700"
                                >
                                    Select a Date
                                </label>

                                <input
                                    id="appointment-date"
                                    type="date"
                                    min={new Date().toISOString().split("T")[0]}
                                    value={selectedDate}
                                    onChange={(event) => {
                                        setSelectedDate(event.target.value);
                                        setError("");
                                    }}
                                    disabled={!selectedDoctor || submitting}
                                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:bg-gray-100"
                                />
                            </div>

                            {!selectedDoctor || !selectedDate ? (
                                <p className="rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-500">
                                    Please select a dentist and date.
                                </p>
                            ) : loadingSlots ? (
                                <p className="rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-500">
                                    Loading available time slots...
                                </p>
                            ) : slots.length === 0 ? (
                                <p className="rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-500">
                                    No available time slots for this date.
                                </p>
                            ) : (
                                <div>
                                    <p className="mb-2 text-sm font-medium text-gray-700">
                                        Available Time Slots
                                    </p>

                                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                                        {slots.map((slot) => {
                                            const time = getSlotTime(slot);

                                            return (
                                                <button
                                                    key={time}
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedSlot(time)
                                                    }
                                                    disabled={submitting}
                                                    className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                                                        selectedSlot === time
                                                            ? "border-emerald-600 bg-emerald-600 text-white"
                                                            : "border-gray-200 text-gray-700 hover:border-emerald-500 hover:bg-emerald-50"
                                                    }`}
                                                >
                                                    {time}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {error && (
                                <p
                                    role="alert"
                                    className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600"
                                >
                                    {error}
                                </p>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={handleBooking}
                            disabled={
                                submitting ||
                                !selectedDoctor ||
                                !selectedDate ||
                                !selectedSlot
                            }
                            className="sticky bottom-0 mt-6 w-full shrink-0 rounded-xl bg-emerald-600 px-4 py-4 font-semibold text-white shadow-lg transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {submitting
                                ? "Booking..."
                                : "Confirm Appointment"}
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}

export default AppointmentModal;
