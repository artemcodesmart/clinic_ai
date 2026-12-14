
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

function Header({ clinic, slug }) {
    const navigate = useNavigate();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);

    const isClinicPage = Boolean(slug);
    const clinicName = clinic?.name || "Dental Clinic";
    const targetPath = isClinicPage ? `/clinic/${slug}` : "/";

    const goToSection = (section) => {
        setMenuOpen(false);

        if (location.pathname !== targetPath) {
            navigate(targetPath, { state: { scrollTo: section } });
            return;
        }

        document.getElementById(section)?.scrollIntoView({
            behavior: "smooth",
        });
    };

    const navItems = [
        { label: "Home", section: "home" },
        { label: "Services", section: "services" },
        { label: "Our Doctors", section: "doctors" },
        { label: "About Us", section: "about" },
    ];

    return (
        <header className="sticky top-0 z-50 w-full border-b border-[#E6ECEC]/80 bg-white/85 shadow-sm shadow-[#183B40]/[0.02] backdrop-blur-xl">

            <div className="mx-auto flex h-[82px] max-w-7xl items-center justify-between gap-5 px-5 sm:px-8 lg:px-12">

                {/* Logo */}
                <Link
                    to={targetPath}
                    onClick={() => setMenuOpen(false)}
                    className="group flex min-w-0 items-center gap-3"
                >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#183B40] text-xl text-white shadow-lg shadow-[#183B40]/15 transition duration-300 group-hover:rotate-6">
                        ✦
                    </div>

                    <div className="min-w-0">
                        <span className="block truncate text-lg font-bold tracking-tight text-[#183B40] sm:text-xl">
                            {clinicName}
                        </span>
                        <span className="hidden text-[9px] font-semibold uppercase tracking-[2.5px] text-[#91AEBB] sm:block">
                            Premium Dental Care
                        </span>
                    </div>
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden items-center gap-8 lg:flex">
                    {navItems.map((item) => (
                        <button
                            key={item.section}
                            onClick={() => goToSection(item.section)}
                            className="group relative py-2 text-[13px] font-medium text-[#718487] transition hover:text-[#183B40]"
                        >
                            {item.label}
                            <span className="absolute bottom-0 left-0 h-[2px] w-0 rounded-full bg-[#91AEBB] transition-all duration-300 group-hover:w-full" />
                        </button>
                    ))}

                    {isClinicPage && (
                        <Link
                            to={`/clinic/${slug}/contacts`}
                            className="text-[13px] font-medium text-[#718487] transition hover:text-[#183B40]"
                        >
                            Contact
                        </Link>
                    )}
                </nav>

                {/* Right Actions */}
                <div className="flex shrink-0 items-center gap-3">

                    <button
                        onClick={() => navigate(`/register/${slug || ""}`)}
                        className="hidden min-h-11 items-center gap-3 rounded-xl bg-[#183B40] px-5 text-xs font-semibold text-white shadow-lg shadow-[#183B40]/10 transition duration-300 hover:-translate-y-0.5 hover:bg-[#27565B] hover:shadow-xl sm:flex"
                    >
                        Book Appointment
                        <span>↗</span>
                    </button>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={menuOpen}
                        className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E1E9E9] bg-white text-[#183B40] transition hover:bg-[#F1F6F6] lg:hidden"
                    >
                        <span className="text-xl">
                            {menuOpen ? "✕" : "☰"}
                        </span>
                    </button>

                </div>
            </div>

            {/* Mobile Navigation */}
            <div
                className={`grid overflow-hidden bg-white transition-all duration-300 lg:hidden ${
                    menuOpen
                        ? "grid-rows-[1fr] border-t border-[#E6ECEC]"
                        : "grid-rows-[0fr]"
                }`}
            >
                <div className="overflow-hidden">
                    <nav className="flex flex-col gap-1 px-5 py-4 sm:px-8">

                        {navItems.map((item) => (
                            <button
                                key={item.section}
                                onClick={() => goToSection(item.section)}
                                className="rounded-xl px-4 py-3 text-left text-sm font-medium text-[#52696D] transition hover:bg-[#F1F6F6] hover:text-[#183B40]"
                            >
                                {item.label}
                            </button>
                        ))}

                        {isClinicPage && (
                            <Link
                                to={`/clinic/${slug}/contacts`}
                                onClick={() => setMenuOpen(false)}
                                className="rounded-xl px-4 py-3 text-sm font-medium text-[#52696D] transition hover:bg-[#F1F6F6]"
                            >
                                Contact
                            </Link>
                        )}

                        <button
                            onClick={() => {
                                setMenuOpen(false);
                                navigate(`/register/${slug || ""}`);
                            }}
                            className="mt-3 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#183B40] px-5 text-sm font-semibold text-white transition hover:bg-[#27565B]"
                        >
                            Book Appointment ↗
                        </button>

                    </nav>
                </div>
            </div>

        </header>
    );
}

export default Header;
