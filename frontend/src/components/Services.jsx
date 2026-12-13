
import { Link } from "react-router-dom";

const services = [
    {
        number: "01",
        title: "Dental Implants",
        description:
            "Restore your smile with modern dental implant solutions designed for comfort and durability.",
        icon: "✦",
    },
    {
        number: "02",
        title: "Teeth Whitening",
        description:
            "Brighten your smile with professional whitening treatments and visible results.",
        icon: "☼",
    },
    {
        number: "03",
        title: "Cosmetic Dentistry",
        description:
            "Improve the appearance of your teeth with personalized cosmetic dental care.",
        icon: "◇",
    },
];

function Services({ slug }) {
    return (
        <section
            id="services"
            className="bg-white px-5 py-20 sm:px-8 sm:py-24 lg:px-12"
        >
            <div className="mx-auto max-w-7xl">

                {/* Heading */}
                <div className="mx-auto mb-14 max-w-2xl text-center">

                    <span className="inline-block text-xs font-bold tracking-[2px] text-[#668995]">
                        WHAT WE OFFER
                    </span>

                    <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#123D35] sm:text-4xl lg:text-5xl">
                        Our Dental Services
                    </h2>

                    <p className="mt-5 text-base leading-7 text-gray-500 sm:text-lg">
                        Complete dental care to help you maintain a healthy,
                        confident and beautiful smile.
                    </p>

                </div>

                {/* Services Grid */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

                    {services.map((service) => (
                        <article
                            key={service.number}
                            className="group flex flex-col rounded-2xl border border-[#E5ECEE] bg-[#F8FAFA] p-7 transition duration-300 hover:-translate-y-1 hover:border-[#B7C9CE] hover:bg-white hover:shadow-xl sm:p-8"
                        >

                            {/* Card Top */}
                            <div className="mb-8 flex items-center justify-between">

                                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#EAF1F3] text-2xl text-[#668995] transition group-hover:bg-[#123D35] group-hover:text-white">
                                    {service.icon}
                                </div>

                                <span className="text-sm font-semibold tracking-wider text-[#A8B9BE]">
                                    {service.number}
                                </span>

                            </div>

                            {/* Card Content */}
                            <h3 className="text-xl font-bold text-[#123D35] sm:text-2xl">
                                {service.title}
                            </h3>

                            <p className="mt-4 flex-grow text-sm leading-7 text-gray-500 sm:text-base">
                                {service.description}
                            </p>

                            {/* Card Link */}
                            <Link
                                to={`/register/${slug}`}
                                className="mt-8 inline-flex items-center gap-2 font-semibold text-[#123D35] transition group-hover:text-[#668995]"
                            >
                                Book a visit
                                <span className="transition-transform group-hover:translate-x-1">
                                    →
                                </span>
                            </Link>

                        </article>
                    ))}

                </div>

            </div>
        </section>
    );
}

export default Services;
