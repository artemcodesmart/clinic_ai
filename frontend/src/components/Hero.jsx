
import { useNavigate } from "react-router-dom";
import heroImage from "../assets/dental-hero.png";

function Hero({ slug, clinic, section }) {
    const navigate = useNavigate();

    const title = section?.title || "A Healthy Smile Starts With Us.";
    const subtitle = section?.subtitle || "";
    const description = section?.description ||
        "Experience modern dental care with our professional team. We combine advanced technology, comfort and personalized treatment for every patient.";

    const buttonText = section?.button_text || "Book Appointment";

    return (
        <section
            id="home"
            className="relative overflow-hidden bg-gradient-to-br from-[#EAF1F3] via-white to-[#F5F8F9]"
        >
            <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:px-12 lg:py-24">

                {/* Hero Content */}
                <div className="max-w-2xl">

                    <span className="mb-6 inline-block rounded-full bg-[#91AEBB]/15 px-4 py-2 text-xs font-bold tracking-[1.5px] text-[#668995]">
                        {subtitle || clinic?.name || "YOUR SMILE, OUR PRIORITY"}
                    </span>

                    <h1 className="text-4xl font-bold leading-[1.15] tracking-tight text-[#123D35] sm:text-5xl lg:text-6xl">
                        {title}
                    </h1>

                    <p className="mt-6 max-w-xl text-base leading-8 text-gray-500 sm:text-lg">
                        {description}
                    </p>

                    {/* Buttons */}
                    <div className="mt-8 flex flex-col gap-4 sm:flex-row">

                        <button
                            onClick={() => navigate(`/register/${slug}`)}
                            className="flex min-h-12 items-center justify-center rounded-xl bg-[#123D35] px-7 py-3.5 font-semibold text-white shadow-sm transition hover:bg-[#1B5147] hover:shadow-md"
                        >
                            {buttonText}
                        </button>

                        <a
                            href="#services"
                            className="flex min-h-12 items-center justify-center rounded-xl border border-[#B7C9CE] bg-white px-7 py-3.5 font-semibold text-[#123D35] transition hover:bg-[#EAF1F3]"
                        >
                            Explore Services →
                        </a>

                    </div>

                    {/* Statistics */}
                    <div className="mt-12 grid grid-cols-3 gap-4 border-t border-[#DCE6E9] pt-8 sm:gap-8">

                        <div>
                            <strong className="block text-2xl font-bold text-[#123D35] sm:text-3xl">
                                10+
                            </strong>
                            <span className="mt-1 block text-xs text-gray-500 sm:text-sm">
                                Years Experience
                            </span>
                        </div>

                        <div>
                            <strong className="block text-2xl font-bold text-[#123D35] sm:text-3xl">
                                2k+
                            </strong>
                            <span className="mt-1 block text-xs text-gray-500 sm:text-sm">
                                Happy Patients
                            </span>
                        </div>

                        <div>
                            <strong className="block text-2xl font-bold text-[#123D35] sm:text-3xl">
                                100%
                            </strong>
                            <span className="mt-1 block text-xs text-gray-500 sm:text-sm">
                                Personal Care
                            </span>
                        </div>

                    </div>
                </div>

                {/* Hero Image */}
                <div className="relative mx-auto w-full max-w-xl lg:max-w-none">

                    <div className="absolute -right-5 -top-5 h-32 w-32 rounded-full bg-[#91AEBB]/20 blur-2xl sm:h-48 sm:w-48" />

                    <div className="relative overflow-hidden rounded-3xl shadow-xl">
                        <img
                            src={section?.image?.url || heroImage}
                            alt={
                                section?.image?.alt_text ||
                                `${clinic?.name || "Dental Clinic"} Dental Care`
                            }
                            className="h-[320px] w-full object-cover sm:h-[420px] lg:h-[520px]"
                        />
                    </div>

                </div>

            </div>
        </section>
    );
}

export default Hero;
