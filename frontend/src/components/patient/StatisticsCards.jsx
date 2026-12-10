function StatisticsCards({
    upcomingCount,
    completedCount,
    cancelledCount,
}) {
    const statistics = [
        {
            label: "Upcoming",
            value: upcomingCount,
            description: "Scheduled appointments",
            icon: "◷",
            color: "bg-[#eaf4ef] text-[#477c69]",
        },
        {
            label: "Completed",
            value: completedCount,
            description: "Clinic visits",
            icon: "✓",
            color: "bg-[#edf1fa] text-[#6379a8]",
        },
        {
            label: "Cancelled",
            value: cancelledCount,
            description: "Cancelled appointments",
            icon: "×",
            color: "bg-[#fbefed] text-[#bd796c]",
        },
    ];

    return (
        <section className="grid gap-4 sm:grid-cols-3">
            {statistics.map((item) => (
                <div
                    key={item.label}
                    className="rounded-2xl border border-[#e7eeea] bg-white p-5 transition hover:-translate-y-1 hover:shadow-sm"
                >
                    <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-[#84958d]">
                            {item.label}
                        </p>

                        <div
                            className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl ${item.color}`}
                        >
                            {item.icon}
                        </div>
                    </div>

                    <p className="mt-4 text-3xl font-bold tracking-tight text-[#193b32]">
                        {item.value}
                    </p>

                    <p className="mt-1 text-xs text-[#91a49a]">
                        {item.description}
                    </p>
                </div>
            ))}
        </section>
    );
}

export default StatisticsCards;