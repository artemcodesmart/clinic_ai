
import { Link } from "react-router-dom";

const advantages = [
    {
        number: "01",
        title: "Personalized Care",
        description: "Treatment plans adapted to each patient's needs.",
    },
    {
        number: "02",
        title: "Modern Approach",
        description: "A focus on modern techniques and patient comfort.",
    },
    {
        number: "03",
        title: "Friendly Team",
        description: "A welcoming environment throughout your visit.",
    },
];

function About({ slug, clinic }) {
    const clinicName = clinic?.name || "Our Clinic";

    return (
        <section
            id="about"
            className="bg-[#F5F8F9] px-5 py-20 sm:px-8 sm:py-24 lg:px-12"
        >
            <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2 lg:gap-20">

                {/* About Content */}
                <div>

                    <span className="inline-block text-xs font-bold tracking-[2px] text-[#668995]">
                        ABOUT OUR CLINIC
                    </span>

                    <h2 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-[#123D35] sm:text-4xl lg:text-5xl">
                        Your Smile Deserves
                        <span className="block text-[#668995]">
                            The Best Care
                        </span>
                    </h2>

                    <p className="mt-7 text-base leading-8 text-gray-500">
                        At {clinicName}, we believe that a healthy
                        smile starts with attentive care, clear communication
                        and a comfortable experience.
                    </p>

                    <p className="mt-4 text-base leading-8 text-gray-500">
                        Our goal is to make every visit as welcoming and
                        straightforward as possible, while helping you
                        make confident decisions about your dental health.
                    </p>

                    <Link
                        to={`/register/${slug}`}
                        className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#123D35] px-7 py-3.5 font-semibold text-white transition hover:bg-[#1B5147]"
                    >
                        Book Your Visit
                        <span>→</span>
                    </Link>

                </div>

                {/* Advantages */}
                <div className="space-y-4">

                    {advantages.map((item) => (
                        <div
                            key={item.number}
                            className="group flex gap-5 rounded-2xl border border-[#E1E9EB] bg-white p-6 transition duration-300 hover:border-[#B7C9CE] hover:shadow-lg sm:gap-7 sm:p-8"
                        >

                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EAF1F3] text-sm font-bold text-[#668995] transition group-hover:bg-[#123D35] group-hover:text-white">
                                {item.number}
                            </span>

                            <div>
                                <h3 className="text-lg font-bold text-[#123D35] sm:text-xl">
                                    {item.title}
                                </h3>

                                <p className="mt-2 text-sm leading-7 text-gray-500 sm:text-base">
                                    {item.description}
                                </p>
                            </div>

                        </div>
                    ))}

                </div>

            </div>
        </section>
    );
}

export default About;
