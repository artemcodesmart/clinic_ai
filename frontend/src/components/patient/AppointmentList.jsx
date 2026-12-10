
function AppointmentCard({
    appointment,
    getDoctorName,
    formatDate,
    getStatusStyle,
    getStatusLabel,
}) {
    return (
        <article className="rounded-2xl border border-[#e7eeea] bg-white p-5 transition hover:border-[#b8d8cd] hover:shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#eaf4ef] text-xl text-[#477c69]">
                        ✚
                    </div>

                    <div>
                        <p className="font-semibold text-[#193b32]">
                            {getDoctorName(appointment)}
                        </p>

                        <p className="mt-1 text-sm text-[#84958d]">
                            Date and Time
                        </p>

                        <p className="mt-1 text-sm font-medium text-[#365b4e]">
                            {formatDate(appointment.scheduled_at)}
                        </p>
                    </div>
                </div>

                <span
                    className={`w-fit rounded-full px-3 py-2 text-xs font-semibold ${getStatusStyle(appointment.status)}`}
                >
                    {getStatusLabel(appointment.status)}
                </span>
            </div>
        </article>
    );
}

function AppointmentList({
    appointments = [],
    getDoctorName,
    formatDate,
    getStatusStyle,
    getStatusLabel,
}) {
    if (!appointments.length) {
        return (
            <div className="rounded-2xl border border-dashed border-[#dce8e1] bg-white px-6 py-12 text-center">
                <div className="mb-3 text-3xl text-[#9bb8aa]">◷</div>

                <p className="font-medium text-[#365b4e]">
                    No appointments yet
                </p>

                <p className="mt-1 text-sm text-[#84958d]">
                    Your appointment history will appear here
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {appointments.map((appointment) => (
                <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    getDoctorName={getDoctorName}
                    formatDate={formatDate}
                    getStatusStyle={getStatusStyle}
                    getStatusLabel={getStatusLabel}
                />
            ))}
        </div>
    );
}

export default AppointmentList;
