function PatientSidebar({
    tabs,
    activeTab,
    onTabChange,
    patient,
    onOpenChat,
    onLogout,
}) {
    return (
        <aside className="hidden w-[260px] shrink-0 flex-col border-r border-[#e8efeb] bg-white px-6 py-7 lg:flex">
            <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#477c69] text-xl font-bold text-white">
                    +
                </div>

                <div>
                    <p className="text-lg font-bold tracking-tight text-[#193b32]">
                        Dental Care
                    </p>
                    <p className="text-[11px] tracking-wide text-[#91a49a]">
                        PATIENT PORTAL
                    </p>
                </div>
            </div>

            <div className="mb-3 mt-12 text-[10px] font-bold tracking-[0.16em] text-[#a1b0a8]">
                PATIENT DASHBOARD
            </div>

            <nav className="space-y-1">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => onTabChange(tab.id)}
                        className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                            activeTab === tab.id
                                ? "bg-[#eaf4ef] text-[#356653]"
                                : "text-[#75887e] hover:bg-[#f5f8f6] hover:text-[#356653]"
                        }`}
                    >
                        <span className="w-5 text-center text-lg">
                            {tab.icon}
                        </span>
                        {tab.label}
                    </button>
                ))}
            </nav>

            <div className="mt-auto">
                <div className="rounded-2xl bg-[#edf5f0] p-5">
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-lg text-[#477c69]">
                        ✦
                    </div>

                    <h3 className="text-sm font-semibold text-[#244b3e]">
                        Need Help?
                    </h3>

                    <p className="mt-2 text-xs leading-5 text-[#71877b]">
                        Our AI assistant can help you find a convenient appointment time.
                    </p>

                    <button
                        onClick={onOpenChat}
                        className="mt-4 w-full rounded-xl bg-[#477c69] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#356653]"
                    >
                        Open AI Assistant
                    </button>
                </div>

                <div className="mt-6 border-t border-[#edf1ee] pt-5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e4eee8] font-semibold text-[#477c69]">
                            {patient.name?.charAt(0)?.toUpperCase() || "P"}
                        </div>

                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">
                                {patient.name || "Patient"}
                            </p>
                            <p className="text-xs text-[#91a49a]">
                                Patient Account
                            </p>
                        </div>
                    </div>
                </div>

                <button
                    onClick={onLogout}
                    className="mt-5 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-500 transition hover:bg-red-50"
                >
                    <span className="text-lg">↪</span>
                    Log Out
                </button>
            </div>
        </aside>
    );
}

export default PatientSidebar;