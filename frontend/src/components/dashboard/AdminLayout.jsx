
import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

function AdminLayout() {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <div className="min-h-screen bg-[#F5F7F8] lg:flex">

            {/* Mobile menu button */}

            <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                className="
                    fixed top-4 left-4 z-50
                    flex h-11 w-11 items-center justify-center
                    rounded-xl bg-white
                    border border-[#E8EEF0]
                    text-[#526F7C] text-xl
                    shadow-sm
                    lg:hidden
                "
                aria-label="Toggle navigation"
                aria-expanded={menuOpen}
            >
                {menuOpen ? "✕" : "☰"}
            </button>

            {/* Mobile overlay */}

            {menuOpen && (
                <div
                    className="fixed inset-0 z-30 bg-black/30 lg:hidden"
                    onClick={() => setMenuOpen(false)}
                />
            )}

            {/* Sidebar */}

            <Sidebar
                menuOpen={menuOpen}
                onNavigate={() => setMenuOpen(false)}
            />

            {/* Main content */}

            <main className="
                min-w-0 flex-1
                min-h-screen
                px-4 pt-20 pb-6
                sm:px-6
                lg:px-8 lg:pt-8
            ">
                <Outlet />
            </main>

        </div>
    );
}

export default AdminLayout;
