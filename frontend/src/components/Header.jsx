
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Header.css";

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
            behavior: "smooth"
        });
    };

    const clinicName = clinic?.name || "Dental Clinic";

    return (
        <header className="site-header">
            <div className="header-container">

                <Link
                    to={isClinicPage ? `/clinic/${slug}` : "/"}
                    className="clinic-logo"
                >
                    <span className="logo-icon">✦</span>
                    <span>{clinicName}</span>
                </Link>

                <nav className="header-nav">
                    <a href="#home" onClick={(e) => {
                        e.preventDefault();
                        goToSection("home");
                    }}>Home</a>

                    <a href="#services" onClick={(e) => {
                        e.preventDefault();
                        goToSection("services");
                    }}>Services</a>

                    <a href="#doctors" onClick={(e) => {
                        e.preventDefault();
                        goToSection("doctors");
                    }}>Our Doctors</a>

                    <a href="#about" onClick={(e) => {
                        e.preventDefault();
                        goToSection("about");
                    }}>About Us</a>
                    <Link to={`/clinic/${slug}/contacts`}>Contact</Link>
                </nav>

            </div>
        </header>
    );
}

export default Header;
