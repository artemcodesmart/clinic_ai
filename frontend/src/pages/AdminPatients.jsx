
import { useEffect, useState } from "react";
import api from "../services/api";

function AdminPatients() {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchPatients = async () => {
            try {
                const response = await api.get("/leads/");
                const data = response.data;

                setPatients(
                    Array.isArray(data)
                        ? data
                        : data.results ?? []
                );
            } catch (err) {
                console.error("Error loading patients:", err);
                setError("Could not load patients.");
            } finally {
                setLoading(false);
            }
        };

        fetchPatients();
    }, []);

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    return (
        <div className="min-h-full bg-[#F5F8F8] p-4 sm:p-6 lg:p-8">

            {/* Header */}
            <div className="mb-8">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#91AEBB]">
                    Clinic management
                </p>

                <h1 className="text-2xl font-semibold tracking-tight text-[#183B40] sm:text-3xl">
                    Patients
                </h1>

                <p className="mt-2 text-sm text-[#829395]">
                    Manage your clinic patients and registration information.
                </p>
            </div>

            {/* Patients card */}
            <div className="overflow-hidden rounded-2xl border border-[#DDE6E7] bg-white shadow-[0_4px_24px_rgba(24,59,64,0.03)]">

                {/* Card header */}
                <div className="flex items-center justify-between border-b border-[#EDF1F1] px-5 py-5 sm:px-6">
                    <div>
                        <h2 className="font-semibold text-[#183B40]">
                            Patient directory
                        </h2>

                        <p className="mt-1 text-xs text-[#829395]">
                            {patients.length} registered patients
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

                {/* Content */}
                {loading ? (
                    <div className="space-y-4 p-6">
                        {[1, 2, 3, 4].map((item) => (
                            <div
                                key={item}
                                className="h-16 animate-pulse rounded-xl bg-[#F3F6F6]"
                            />
                        ))}
                    </div>
                ) : error ? (
                    <div className="px-6 py-12 text-center">
                        <p className="text-sm text-red-500">{error}</p>
                    </div>
                ) : patients.length === 0 ? (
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
                            No patients yet
                        </h3>

                        <p className="mt-2 text-sm text-[#829395]">
                            Registered patients will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[600px] text-left">
                            <thead className="bg-[#F8FAFA]">
                                <tr className="text-[11px] font-semibold uppercase tracking-wider text-[#829395]">
                                    <th className="px-6 py-4">Patient</th>
                                    <th className="px-6 py-4">Phone number</th>
                                    <th className="px-6 py-4">Registration date</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#EDF1F1]">
                                {patients.map((patient) => (
                                    <tr
                                        key={patient.id}
                                        className="transition hover:bg-[#FAFCFC]"
                                    >
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF1F2] text-sm font-semibold text-[#183B40]">
                                                    {patient.name?.charAt(0)?.toUpperCase() || "P"}
                                                </div>

                                                <span className="font-medium text-[#183B40]">
                                                    {patient.name || "Unnamed patient"}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="px-6 py-5 text-sm text-[#829395]">
                                            {patient.phone || "Not provided"}
                                        </td>

                                        <td className="px-6 py-5">
                                            <span className="text-sm text-[#183B40]">
                                                {formatDate(patient.created_at)}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default AdminPatients;
