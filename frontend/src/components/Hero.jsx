
import { useNavigate } from "react-router-dom";
import "./Hero.css";
import heroImage from "../assets/dental-hero.png";

function Hero({ slug, clinic, section }) {
    const navigate = useNavigate();

    const title = section?.title || "A Healthy Smile Starts With Us.";
    const subtitle = section?.subtitle || "";
    const description = section?.description ||
        "Experience modern dental care with our professional team. We combine advanced technology, comfort and personalized treatment for every patient.";

    const buttonText = section?.button_text || "Book Appointment";

    return (
        <section className="hero-section" id="home">
            <div className="hero-container">

                <div className="hero-content">

                    <span className="hero-label">
                        {subtitle || clinic?.name || "YOUR SMILE, OUR PRIORITY"}
                    </span>

                    <h1>{title}</h1>

                    <p>{description}</p>

                    <div className="hero-buttons">

                        <button
                            className="hero-primary-button"
                            onClick={() => navigate(`/register/${slug}`)}
                        >
                            {buttonText}
                        </button>

                        <a href="#services" className="hero-secondary-button">
                            Explore Services →
                        </a>

                    </div>

                    <div className="hero-stats">
                        <div>
                            <strong>10+</strong>
                            <span>Years Experience</span>
                        </div>

                        <div>
                            <strong>2k+</strong>
                            <span>Happy Patients</span>
                        </div>

                        <div>
                            <strong>100%</strong>
                            <span>Personal Care</span>
                        </div>
                    </div>

                </div>

                <div className="hero-image">
                   <img
    src={section?.image?.url || heroImage}
    alt={
        section?.image?.alt_text ||
        `${clinic?.name || "Dental Clinic"} Dental Care`
    }
/>
                </div>

            </div>
        </section>
    );
}

export default Hero;
