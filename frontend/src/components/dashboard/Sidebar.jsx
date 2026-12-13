
import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import LogoutButton from "../LogoutButton";
import api from "../../services/api";

function Sidebar({ menuOpen, onNavigate }) {
    const [clinic, setClinic] = useState(null);

    useEffect(() => {
        const fetchClinic = async () => {
            try {
                const response = await api.get("/auth/me/");
                setClinic(response.data.clinic);
            } catch (error) {
                console.error("CLINIC LOAD ERROR:", error);
            }
        };

        fetchClinic();
    }, []);

    const navigation = [
        { to: "/admin", label: "Dashboard", icon: "⌂", end: true },
        { to: "/admin/appointments", label: "Appointments", icon: "▦" },
        { to: "/admin/doctors", label: "Doctors", icon: "♙" },
        { to: "/admin/patients", label: "Patients", icon: "♧" },
        { to: "/admin/conversations", label: "Conversations", icon: "▤" },
        { to: "/admin/website", label: "Website Builder", icon: "▣" },
        { to: "/admin/settings", label: "Settings", icon: "⚙" },
    ];

    return (
        <aside
            className={`
                fixed inset-y-0 left-0 z-40
                flex w-72 flex-col
                bg-white border-r border-[#E8EEF0]
                shadow-sm
                transition-transform duration-300
                lg:translate-x-0 lg:static lg:shadow-none
                ${menuOpen ? "translate-x-0" : "-translate-x-full"}
            `}
        >

            {/* Brand */}

            <div className="px-7 pt-8 pb-7 border-b border-[#EEF2F3]">

                <h2 className="text-2xl font-bold tracking-tight text-[#344B56] truncate">
                    {clinic?.name || "Clinic"}
                </h2>

                <p className="text-xs text-[#91AEBB] font-medium mt-2 tracking-wide">
                    DENTAL CARE MANAGEMENT
                </p>

                {clinic?.slug && (
                    <p className="text-xs text-gray-400 mt-2 truncate">
                        {clinic.slug}
                    </p>
                )}

            </div>

            {/* Navigation */}

            <nav
                className="flex-1 px-4 py-6 space-y-1 overflow-y-auto"
                onClick={onNavigate}
            >

                <p className="px-3 mb-4 text-[10px] font-bold tracking-[2px] text-gray-400 uppercase">
                    Main Menu
                </p>

                {navigation.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        className={({ isActive }) => `
                            flex items-center gap-3
                            px-4 py-3 rounded-xl
                            text-sm font-medium
                            transition-all duration-200
                            ${
                                isActive
                                    ? "bg-[#EAF0F3] text-[#526F7C]"
                                    : "text-gray-500 hover:bg-[#F5F8F9] hover:text-[#526F7C]"
                            }
                        `}
                    >
                        <span className="w-5 text-lg text-center">
                            {item.icon}
                        </span>

                        {item.label}
                    </NavLink>
                ))}

            </nav>

            {/* Bottom */}

            <div className="p-5 border-t border-[#EEF2F3]">
                <LogoutButton />
            </div>

        </aside>
    );
}

export default Sidebar;
