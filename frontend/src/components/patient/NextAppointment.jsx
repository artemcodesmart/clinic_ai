function NextAppointment({
    appointments,
    onBookAppointment,
    formatDate,
    getDoctorName,
    getStatusStyle,
    getStatusLabel,
}) {
    const nextAppointment = appointments[0];

    return (
        <section>
            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold">
                    Next Appointment
                </h2>

                <span className="text-xs font-medium text-[#91a49a]">
                    NEXT APPOINTMENT
                </span>
            </div>

            {nextAppointment ? (
                <div className="overflow-hidden rounded-2xl border border-[#dcebe3] bg-white">
                    <div className="grid md:grid-cols-[1fr_auto]">
                        <div className="p-6 sm:p-8">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf4ef] text-xl text-[#477c69]">
                                    ✚
                                </div>

                                <div>
                                    <p className="text-xs text-[#91a49a]">
                                        Your Next Visit
                                    </p>

                                    <p className="font-semibold text-[#193b32]">
                                        {getDoctorName(nextAppointment)}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-7">
                                <p className="text-xs text-[#91a49a]">
                                    Date and Time
                                </p>

                                <p className="mt-2 text-xl font-bold text-[#244b3e]">
                                    {formatDate(nextAppointment.scheduled_at)}
                                </p>
                            </div>

                            <span
                                className={`mt-5 inline-flex rounded-full px-3 py-2 text-xs font-semibold ${getStatusStyle(nextAppointment.status)}`}
                            >
                                {getStatusLabel(nextAppointment.status)}
                            </span>
                        </div>

                        <div className="flex items-center justify-center bg-[#edf5f0] px-10 py-8">
                            <div className="text-center">
                                <div className="text-5xl text-[#477c69]">
                                    ◷
                                </div>

                                <p className="mt-3 text-xs font-medium text-[#668176]">
                                    See You Soon!
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="rounded-2xl border border-dashed border-[#dce8e1] bg-white p-7">
                    <p className="font-semibold text-[#365b4e]">
                        You Have No Upcoming Appointments
                    </p>

                    <p className="mt-2 text-sm text-[#84958d]">
                        You can choose a convenient time with our AI assistant.
                    </p>

                    <button
                        onClick={onBookAppointment}
                        className="mt-5 rounded-xl bg-[#477c69] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#356653]"
                    >
                        Book an Appointment →
                    </button>
                </div>
            )}
        </section>
    );
}

export default NextAppointment;