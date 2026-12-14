
import { useEffect, useState } from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

import api from "../services/api";

function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [chartData, setChartData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [chartLoading, setChartLoading] = useState(true);
    const [error, setError] = useState("");
    const [chartError, setChartError] = useState("");
    const [recentAppointments, setRecentAppointments] = useState([]);
    const [appointmentsLoading, setAppointmentsLoading] = useState(true);

    useEffect(() => {
        const loadStats = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/dashboard/stats/");
                setStats(response.data);
            } catch (error) {
                console.error("Dashboard stats error:", error);
                setError("Failed to load dashboard statistics.");
            } finally {
                setLoading(false);
            }
        };

        const loadChart = async () => {
            try {
                setChartLoading(true);
                setChartError("");

                const response = await api.get("/dashboard/chart/");
                setChartData(response.data);
            } catch (error) {
                console.error("Dashboard chart error:", error);
                setChartError("Failed to load appointments chart.");
            } finally {
                setChartLoading(false);
            }
        };

        const loadRecentAppointments = async () => {
            try {
                setAppointmentsLoading(true);

                const response = await api.get(
                    "/dashboard/recent-appointments/"
                );

                setRecentAppointments(response.data);
            } catch (error) {
                console.error("Recent appointments error:", error);
            } finally {
                setAppointmentsLoading(false);
            }
        };

        loadStats();
        loadChart();
        loadRecentAppointments();
    }, []);

    const statCards = [
        {
            title: "Total Appointments",
            value: stats?.appointments ?? 0,
            icon: "calendar",
        },
        {
            title: "Total Patients",
            value: stats?.patients ?? 0,
            icon: "users",
        },
        {
            title: "Doctors",
            value: stats?.doctors ?? 0,
            icon: "stethoscope",
        },
        {
            title: "Conversations",
            value: stats?.conversations ?? 0,
            icon: "messages",
        },
    ];

    const getStatusStyle = (status) => {
        const styles = {
            pending: "bg-amber-50 text-amber-700 border-amber-100",
            confirmed: "bg-emerald-50 text-emerald-700 border-emerald-100",
            completed: "bg-sky-50 text-sky-700 border-sky-100",
            cancelled: "bg-red-50 text-red-600 border-red-100",
        };

        return styles[status] || "bg-gray-50 text-gray-600 border-gray-100";
    };

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const renderIcon = (icon) => {
        const common = {
            width: 22,
            height: 22,
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            strokeWidth: 1.7,
            strokeLinecap: "round",
            strokeLinejoin: "round",
        };

        switch (icon) {
            case "calendar":
                return (
                    <svg {...common}>
                        <rect x="3" y="5" width="18" height="16" rx="2" />
                        <path d="M16 3v4M8 3v4M3 11h18" />
                    </svg>
                );

            case "users":
                return (
                    <svg {...common}>
                        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="10" cy="7" r="4" />
                        <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                );

            case "stethoscope":
                return (
                    <svg {...common}>
                        <path d="M6 3v5a4 4 0 0 0 8 0V3" />
                        <path d="M6 3H4v2h2M14 3h2v2h-2" />
                        <path d="M10 12v2a4 4 0 0 0 8 0v-1" />
                        <circle cx="18" cy="11" r="2" />
                    </svg>
                );

            default:
                return (
                    <svg {...common}>
                        <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
                    </svg>
                );
        }
    };

    return (
        <div className="min-h-screen bg-[#F5F8F8] px-5 py-8 sm:px-8 lg:px-10">

            <div className="mx-auto max-w-[1450px]">

                {/* HEADER */}

                <header className="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[2px] text-[#91AEBB]">
                            CLINIC MANAGEMENT
                        </p>

                        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#183B40]">
                            Dashboard
                        </h1>

                        <p className="mt-2 text-sm text-[#829395]">
                            Welcome to your management panel.
                        </p>
                    </div>
                </header>

                {/* ERROR */}

                {error && (
                    <div className="mb-6 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                        {error}
                    </div>
                )}

                {/* STATISTICS */}

                <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                    {statCards.map((card) => (
                        <div
                            key={card.title}
                            className="rounded-2xl border border-[#E3EBEB] bg-white p-6 transition duration-200 hover:-translate-y-1 hover:shadow-[0_12px_35px_rgba(24,59,64,0.06)]"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-[#829395]">
                                    {card.title}
                                </p>

                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EDF3F3] text-[#527985]">
                                    {renderIcon(card.icon)}
                                </div>
                            </div>

                            <div className="mt-6">
                                <h2 className="text-3xl font-semibold tracking-tight text-[#183B40] tabular-nums">
                                    {loading ? (
                                        <span className="inline-block h-9 w-16 animate-pulse rounded-lg bg-[#EDF2F2]" />
                                    ) : (
                                        card.value
                                    )}
                                </h2>

                                <p className="mt-2 text-xs text-[#A0ADAF]">
                                    Overview
                                </p>
                            </div>
                        </div>
                    ))}

                </section>

                {/* CHART */}

                <section className="mb-8 rounded-2xl border border-[#E3EBEB] bg-white p-5 sm:p-7">

                    <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-semibold text-[#183B40]">
                                Appointments
                            </h2>

                            <p className="mt-1 text-sm text-[#829395]">
                                Appointment activity over the last 7 days
                            </p>
                        </div>

                        <span className="rounded-lg bg-[#F0F5F5] px-3 py-2 text-xs font-medium text-[#527985]">
                            Last 7 days
                        </span>
                    </div>

                    {chartError && (
                        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                            {chartError}
                        </p>
                    )}

                    {chartLoading ? (
                        <div className="flex h-[280px] items-center justify-center">
                            <p className="text-sm text-[#829395]">
                                Loading chart...
                            </p>
                        </div>
                    ) : !chartError ? (
                        <div className="h-[280px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={chartData}
                                    margin={{
                                        top: 10,
                                        right: 5,
                                        left: -20,
                                        bottom: 0,
                                    }}
                                    barCategoryGap="25%"
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                        stroke="#E6EEEC"
                                    />

                                    <XAxis
                                        dataKey="date"
                                        tickFormatter={(date) => date.slice(5)}
                                        tick={{
                                            fontSize: 11,
                                            fill: "#829395",
                                        }}
                                        axisLine={false}
                                        tickLine={false}
                                        interval="preserveStartEnd"
                                        minTickGap={10}
                                    />

                                    <YAxis
                                        allowDecimals={false}
                                        width={35}
                                        tick={{
                                            fontSize: 11,
                                            fill: "#829395",
                                        }}
                                        axisLine={false}
                                        tickLine={false}
                                    />

                                    <Tooltip
                                        cursor={{ fill: "#F0F5F5" }}
                                        contentStyle={{
                                            borderRadius: "12px",
                                            border: "1px solid #E3EBEB",
                                            fontSize: "12px",
                                            boxShadow: "0 8px 25px rgba(24,59,64,0.06)",
                                        }}
                                        labelFormatter={(date) => `Date: ${date}`}
                                        formatter={(value) => [
                                            value,
                                            "Appointments",
                                        ]}
                                    />

                                    <Bar
                                        dataKey="appointments"
                                        name="Appointments"
                                        fill="#527985"
                                        radius={[6, 6, 0, 0]}
                                        maxBarSize={40}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : null}

                </section>

                {/* RECENT APPOINTMENTS */}

                <section className="overflow-hidden rounded-2xl border border-[#E3EBEB] bg-white">

                    <div className="flex flex-col justify-between gap-2 border-b border-[#EAF0F0] px-5 py-6 sm:flex-row sm:items-center sm:px-7">
                        <div>
                            <h2 className="text-lg font-semibold text-[#183B40]">
                                Recent Appointments
                            </h2>

                            <p className="mt-1 text-sm text-[#829395]">
                                Latest 5 appointments
                            </p>
                        </div>

                        <span className="text-xs font-medium text-[#91AEBB]">
                            RECENT ACTIVITY
                        </span>
                    </div>

                    {appointmentsLoading ? (
                        <div className="space-y-4 p-7">
                            {[1, 2, 3].map((item) => (
                                <div
                                    key={item}
                                    className="flex animate-pulse items-center gap-4"
                                >
                                    <div className="h-10 w-10 rounded-full bg-[#EDF2F2]" />
                                    <div className="flex-1 space-y-2">
                                        <div className="h-3 w-1/3 rounded bg-[#EDF2F2]" />
                                        <div className="h-3 w-1/4 rounded bg-[#F1F4F4]" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : recentAppointments.length === 0 ? (
                        <div className="px-6 py-16 text-center">
                            <p className="font-medium text-[#183B40]">
                                No appointments found
                            </p>

                            <p className="mt-2 text-sm text-[#829395]">
                                Recent appointments will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[700px] text-left">
                                <thead>
                                    <tr className="bg-[#F8FAFA] text-[11px] font-semibold uppercase tracking-wider text-[#829395]">
                                        <th className="px-7 py-4">Patient</th>
                                        <th className="px-5 py-4">Doctor</th>
                                        <th className="px-5 py-4">Date & Time</th>
                                        <th className="px-7 py-4">Status</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-[#EDF1F1]">
                                    {recentAppointments.map((appointment) => (
                                        <tr
                                            key={appointment.id}
                                            className="transition hover:bg-[#FAFCFC]"
                                        >
                                            <td className="px-7 py-5">
                                                <p className="text-sm font-semibold text-[#183B40]">
                                                    {appointment.patient_name || "Unknown"}
                                                </p>

                                                <p className="mt-1 text-xs text-[#91A0A2]">
                                                    {appointment.patient_phone || "—"}
                                                </p>
                                            </td>

                                            <td className="px-5 py-5 text-sm text-[#527985]">
                                                {appointment.doctor_name || "Not assigned"}
                                            </td>

                                            <td className="px-5 py-5 text-sm text-[#527985]">
                                                {formatDate(appointment.scheduled_at)}
                                            </td>

                                            <td className="px-7 py-5">
                                                <span
                                                    className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium capitalize ${getStatusStyle(appointment.status)}`}
                                                >
                                                    {appointment.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                </section>

            </div>
        </div>
    );
}

export default AdminDashboard;
