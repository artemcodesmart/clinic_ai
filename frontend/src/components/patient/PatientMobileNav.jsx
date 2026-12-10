
function PatientMobileNav({ tabs, activeTab, onTabChange, onLogout }) {
    return (
        <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-[#e7eeea] bg-white px-1 py-2 lg:hidden">
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => onTabChange(tab.id)}
                    className={`flex flex-col items-center gap-1 rounded-xl py-2 text-[10px] font-medium transition ${
                        activeTab === tab.id
                            ? "text-[#477c69]"
                            : "text-[#9aaba2]"
                    }`}
                >
                    <span className="text-xl">{tab.icon}</span>
                    <span>{tab.label}</span>
                </button>
            ))}

            <button
                onClick={onLogout}
                className="flex flex-col items-center gap-1 rounded-xl py-2 text-[10px] font-medium text-red-500 transition hover:bg-red-50"
            >
                <span className="text-xl">↪</span>
                <span>logout</span>
            </button>
        </nav>
    );
}

export default PatientMobileNav;
