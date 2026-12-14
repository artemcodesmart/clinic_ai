
import { Link } from "react-router-dom";

const advantages = [
    {
        number: "01",
        icon: "✦",
        title: "Personalized Care",
        description:
            "Treatment plans thoughtfully adapted to your individual needs and expectations.",
    },
    {
        number: "02",
        icon: "◇",
        title: "Modern Approach",
        description:
            "Modern dental techniques with a strong focus on precision and patient comfort.",
    },
    {
        number: "03",
        icon: "♡",
        title: "Friendly Team",
        description:
            "A welcoming environment where you feel comfortable and cared for.",
    },
];

function About({ slug, clinic }) {
    const clinicName = clinic?.name || "Our Clinic";

    return (
        <section
            id="about"
            className="relative overflow-hidden bg-white px-5 py-24 sm:px-8 lg:px-12 lg:py-32"
        >
            {/* Background decoration */}
            <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#91AEBB]/10 blur-3xl" />
            <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#EAF1F2] blur-3xl" />

            <div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-[1fr_1fr] lg:gap-20">

                {/* Left Content */}
                <div className="max-w-xl">

                    <span className="inline-flex items-center gap-3 rounded-full border border-[#DCE6E7] bg-[#F8FAFA] px-5 py-2 text-[10px] font-bold tracking-[2.5px] text-[#668995]">
                        <span className="h-px w-5 bg-[#91AEBB]" />
                        ABOUT OUR CLINIC
                    </span>

                    <h2 className="mt-8 text-4xl font-semibold leading-[1.12] tracking-[-1.5px] text-[#183B40] sm:text-5xl lg:text-6xl">
                        Your Smile
                        <br />
                        Deserves
                        <span className="mt-2 block text-[#91AEBB]">
                            The Best Care.
                        </span>
                    </h2>

                    <div className="mt-8 h-1 w-16 rounded-full bg-[#91AEBB]" />

                    <p className="mt-8 text-base leading-8 text-[#718487] sm:text-lg">
                        At <span className="font-semibold text-[#183B40]">{clinicName}</span>,
                        we believe that a healthy smile starts with attentive
                        care, clear communication and a comfortable experience.
                    </p>

                    <p className="mt-5 text-base leading-8 text-[#829395]">
                        Our goal is to make every visit welcoming and
                        straightforward, while helping you make confident
                        decisions about your dental health.
                    </p>

                    {/* CTA */}
                    <div className="mt-10 flex flex-col gap-5 sm:flex-row sm:items-center">

                        <Link
                            to={`/register/${slug}`}
                            className="group inline-flex min-h-14 items-center justify-center gap-4 rounded-2xl bg-[#183B40] px-8 text-sm font-semibold text-white shadow-lg shadow-[#183B40]/15 transition-all duration-300 hover:-translate-y-1 hover:bg-[#27565B] hover:shadow-xl"
                        >
                            Book Your Visit

                            <span className="transition-transform duration-300 group-hover:translate-x-1">
                                →
                            </span>
                        </Link>

                        <span className="text-xs font-medium tracking-wide text-[#91A1A3]">
                            Your comfort comes first.
                        </span>

                    </div>

                    {/* Clinic Identity */}
                    <div className="mt-14 flex items-center gap-4 border-t border-[#E5ECEE] pt-8">

                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#183B40] text-xl text-white shadow-md">
                            ✦
                        </div>

                        <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-[#183B40]">
                                {clinicName}
                            </p>
                            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[2px] text-[#91AEBB]">
                                Dental Care & Wellness
                            </p>
                        </div>

                    </div>

                </div>

                {/* Right Advantages */}
                <div className="relative">

                    {/* Decorative circle */}
                    <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full border border-[#91AEBB]/30" />

                    <div className="relative space-y-5">

                        {advantages.map((item, index) => (
                            <article
                                key={item.number}
                                className="group relative overflow-hidden rounded-[26px] border border-[#E3EBEC] bg-[#F8FAFA] p-7 transition-all duration-500 hover:-translate-x-2 hover:border-[#B7C9CE] hover:bg-white hover:shadow-xl hover:shadow-[#183B40]/10 sm:p-8"
                            >

                                <div className="flex items-start gap-5 sm:gap-7">

                                    {/* Icon */}
                                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#EAF1F2] text-2xl text-[#668995] transition-all duration-300 group-hover:bg-[#183B40] group-hover:text-white">
                                        {item.icon}
                                    </div>

                                    <div className="min-w-0 flex-1">

                                        <div className="mb-3 flex items-center justify-between gap-3">

                                            <span className="text-[10px] font-bold uppercase tracking-[2px] text-[#91AEBB]">
                                                Our Advantage
                                            </span>

                                            <span className="text-sm font-semibold text-[#C1CFD1]">
                                                {item.number}
                                            </span>

                                        </div>

                                        <h3 className="text-xl font-semibold tracking-tight text-[#183B40] sm:text-2xl">
                                            {item.title}
                                        </h3>

                                        <p className="mt-3 text-sm leading-7 text-[#829395] sm:text-base">
                                            {item.description}
                                        </p>

                                    </div>

                                </div>

                                <div className="absolute bottom-0 left-0 h-[3px] w-0 bg-[#91AEBB] transition-all duration-500 group-hover:w-full" />

                            </article>
                        ))}

                    </div>

                    {/* Bottom decoration */}
                    <div className="mt-7 flex items-center justify-center gap-3 text-[10px] font-bold uppercase tracking-[3px] text-[#91AEBB]">
                        <span className="h-px flex-1 bg-[#E3EBEC]" />
                        QUALITY · COMFORT · CARE
                        <span className="h-px flex-1 bg-[#E3EBEC]" />
                    </div>

                </div>

            </div>
        </section>
    );
}

export default About;
