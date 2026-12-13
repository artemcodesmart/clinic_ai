
import { Link, useLocation, useNavigate } from "react-router-dom";

function Header({ clinic, slug }) {
    const navigate = useNavigate();
    const location = useLocation();

    const isClinicPage = Boolean(slug);

    const goToSection = (section) => {
        const targetPath = isClinicPage ? `/clinic/${slug}` : "/";

        if (location.pathname !== targetPath) {
            navigate(targetPath, { state: { scrollTo: section } });
            return;
        }

        document.getElementById(section)?.scrollIntoView({
            behavior: "smooth",
        });
    };

    const clinicName = clinic?.name || "Dental Clinic";

    return (
        <header className="relative z-50 w-full border-b border-[#E8EEF0] bg-white">
            <div className="mx-auto flex min-h-[78px] max-w-7xl items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">

                {/* Logo */}
                <Link
                    to={isClinicPage ? `/clinic/${slug}` : "/"}
                    className="flex min-w-0 shrink-0 items-center gap-2.5 text-xl font-extrabold tracking-tight text-[#123D35] sm:text-2xl"
                >
                    <span className="text-2xl text-[#91AEBB]">✦</span>
                    <span className="truncate">{clinicName}</span>
                </Link>

                {/* Navigation */}
                <nav className="flex items-center gap-5 overflow-x-auto whitespace-nowrap py-2 sm:gap-7 lg:gap-9">

                    <a
                        href="#home"
                        onClick={(e) => {
                            e.preventDefault();
                            goToSection("home");
                        }}
                        className="text-sm font-medium text-gray-600 transition hover:text-[#123D35]"
                    >
                        Home
                    </a>

                    <a
                        href="#services"
                        onClick={(e) => {
                            e.preventDefault();
                            goToSection("services");
                        }}
                        className="text-sm font-medium text-gray-600 transition hover:text-[#123D35]"
                    >
                        Services
                    </a>

                    <a
                        href="#doctors"
                        onClick={(e) => {
                            e.preventDefault();
                            goToSection("doctors");
                        }}
                        className="text-sm font-medium text-gray-600 transition hover:text-[#123D35]"
                    >
                        Our Doctors
                    </a>

                    <a
                        href="#about"
                        onClick={(e) => {
                            e.preventDefault();
                            goToSection("about");
                        }}
                        className="text-sm font-medium text-gray-600 transition hover:text-[#123D35]"
                    >
                        About Us
                    </a>

                    {isClinicPage && (
                        <Link
                            to={`/clinic/${slug}/contacts`}
                            className="text-sm font-semibold text-[#123D35] transition hover:text-[#668995]"
                        >
                            Contact
                        </Link>
                    )}

                </nav>
            </div>
        </header>
    );
}

export default Header;
