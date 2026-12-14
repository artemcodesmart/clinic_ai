
import { useNavigate } from "react-router-dom";
import heroImage from "../assets/dental-hero.jpg";

function Hero({ slug, clinic, section }) {
    const navigate = useNavigate();

    const title = section?.title || "A Healthy Smile Starts With Us.";
    const subtitle = section?.subtitle || "PREMIUM DENTAL CARE";

    const description =
        section?.description ||
        "Experience exceptional dental care with a team that puts your comfort first. Modern technology, thoughtful treatment and beautiful results.";

    const buttonText = section?.button_text || "Book Appointment";

    return (
        <section
            id="home"
            className="relative isolate overflow-hidden bg-[#F5F8F8]"
        >
            {/* Background decoration */}
            <div className="pointer-events-none absolute -left-40 top-10 h-[500px] w-[500px] rounded-full bg-[#91AEBB]/10 blur-3xl" />

            <div className="pointer-events-none absolute -right-40 bottom-0 h-[450px] w-[450px] rounded-full bg-[#DCE8E9]/70 blur-3xl" />

            <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[1fr_1.05fr] lg:gap-20 lg:px-12 lg:py-28">

                {/* Content */}
                <div className="relative z-10 max-w-xl">

                    <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-[#D8E3E5] bg-white/80 px-4 py-2 shadow-sm">
                        <span className="h-2 w-2 rounded-full bg-[#91AEBB]" />

                        <span className="text-[10px] font-bold uppercase tracking-[2.5px] text-[#668995]">
                            {subtitle}
                        </span>
                    </div>

                    <h1 className="text-5xl font-semibold leading-[1.08] tracking-[-2px] text-[#183B40] sm:text-6xl lg:text-[72px]">
                        {title}
                    </h1>

                    <div className="mt-7 h-1 w-16 rounded-full bg-[#91AEBB]" />

                    <p className="mt-7 max-w-lg text-base leading-8 text-[#718487] sm:text-lg">
                        {description}
                    </p>

                    {/* Actions */}
                    <div className="mt-10 flex flex-col gap-4 sm:flex-row">

                        <button
                            onClick={() => navigate(`/register/${slug}`)}
                            className="group flex min-h-14 items-center justify-center gap-4 rounded-2xl bg-[#183B40] px-8 text-sm font-semibold text-white shadow-lg shadow-[#183B40]/15 transition-all duration-300 hover:-translate-y-1 hover:bg-[#27565B] hover:shadow-xl"
                        >
                            {buttonText}

                            <span className="transition-transform duration-300 group-hover:translate-x-1">
                                →
                            </span>
                        </button>

                        <a
                            href="#services"
                            className="flex min-h-14 items-center justify-center gap-3 rounded-2xl border border-[#D5E0E1] bg-white/80 px-8 text-sm font-semibold text-[#183B40] transition-all duration-300 hover:-translate-y-1 hover:border-[#91AEBB] hover:bg-white"
                        >
                            Explore Services
                            <span>↗</span>
                        </a>

                    </div>

                    {/* Statistics */}
                    <div className="mt-14 grid grid-cols-3 gap-5 border-t border-[#DCE5E6] pt-8">

                        <div>
                            <strong className="block text-3xl font-semibold tracking-tight text-[#183B40] sm:text-4xl">
                                10+
                            </strong>

                            <span className="mt-2 block text-[11px] font-medium leading-5 text-[#829395] sm:text-xs">
                                Years of Experience
                            </span>
                        </div>

                        <div>
                            <strong className="block text-3xl font-semibold tracking-tight text-[#183B40] sm:text-4xl">
                                2k+
                            </strong>

                            <span className="mt-2 block text-[11px] font-medium leading-5 text-[#829395] sm:text-xs">
                                Happy Patients
                            </span>
                        </div>

                        <div>
                            <strong className="block text-3xl font-semibold tracking-tight text-[#183B40] sm:text-4xl">
                                100%
                            </strong>

                            <span className="mt-2 block text-[11px] font-medium leading-5 text-[#829395] sm:text-xs">
                                Personal Care
                            </span>
                        </div>

                    </div>
                </div>

                {/* Image */}
                <div className="relative mx-auto w-full max-w-[620px] lg:max-w-none">

                    <div className="absolute -right-5 -top-5 h-32 w-32 rounded-full border border-[#91AEBB]/30 sm:-right-8 sm:-top-8 sm:h-48 sm:w-48" />

                    <div className="relative overflow-hidden rounded-[32px] bg-[#DCE8E9] shadow-2xl shadow-[#183B40]/15 sm:rounded-[40px]">

                        <img
                            src={section?.image?.url || heroImage}
                            alt={
                                section?.image?.alt_text ||
                                `${clinic?.name || "Dental Clinic"} Dental Care`
                            }
                            className="h-[380px] w-full object-cover transition-transform duration-700 hover:scale-105 sm:h-[500px] lg:h-[590px]"
                        />

                        <div className="absolute inset-0 bg-gradient-to-t from-[#102F32]/20 via-transparent to-transparent" />

                    </div>

                </div>

            </div>
        </section>
    );
}

export default Hero;
