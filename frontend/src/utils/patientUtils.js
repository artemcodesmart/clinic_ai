
export function formatDate(value) {
    if (!value) return "Date not specified";

    return new Date(value).toLocaleString("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

export function getStatusLabel(status) {
    const statuses = {
        pending: "Pending Confirmation",
        confirmed: "Confirmed",
        cancelled: "Cancelled",
        completed: "Completed",
        rejected: "Rejected",
    };

    return statuses[status] || status || "Status not specified";
}

export function getStatusStyle(status) {
    const styles = {
        pending: "bg-amber-50 text-amber-700",
        confirmed: "bg-emerald-50 text-emerald-700",
        cancelled: "bg-rose-50 text-rose-700",
        completed: "bg-slate-100 text-slate-600",
        rejected: "bg-rose-50 text-rose-700",
    };

    return styles[status] || "bg-slate-100 text-slate-600";
}

export function getDoctorName(appointment) {
    if (typeof appointment.doctor === "object") {
        return appointment.doctor?.name || "Doctor not specified";
    }

    return (
        appointment.doctor_name ||
        appointment.doctor ||
        "Doctor not specified"
    );
}
