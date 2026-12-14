

import implantsImage from "../assets/services/implants.jpg";
import whiteningImage from "../assets/services/whitening.jpg";
import cosmeticImage from "../assets/services/cosmetic.jpg";
import { Link } from "react-router-dom";

const services = [
    {
        number: "01",
        title: "Dental Implants",
        description:
            "Restore your smile with modern dental implant solutions designed for comfort and durability.",
        icon: "✦",
        image: implantsImage,
    },
    {
        number: "02",
        title: "Teeth Whitening",
        description:
            "Brighten your smile with professional whitening treatments and visible results.",
        icon: "✧",
        image: whiteningImage,
    },
    {
        number: "03",
        title: "Cosmetic Dentistry",
        description:
            "Improve the appearance of your teeth with personalized cosmetic dental care.",
        icon: "◇",
        image: cosmeticImage,
    },
];

function Services({ slug }) {
    return (
        <section
            id="services"
            className="relative overflow-hidden bg-[#F5F8F8] px-5 py-24 sm:px-8 lg:px-12 lg:py-32"
        >
            {/* Background decoration */}
            <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full border border-[#91AEBB]/20" />
            <div className="pointer-events-none absolute -right-32 bottom-10 h-96 w-96 rounded-full bg-[#91AEBB]/10 blur-3xl" />

            <div className="relative mx-auto max-w-7xl">

                {/* Heading */}
                <div className="mx-auto mb-16 max-w-2xl text-center">

                    <span className="inline-flex items-center gap-3 rounded-full border border-[#DCE6E7] bg-white px-5 py-2 text-[10px] font-bold tracking-[2.5px] text-[#668995]">
                        <span className="h-px w-5 bg-[#91AEBB]" />
                        WHAT WE OFFER
                        <span className="h-px w-5 bg-[#91AEBB]" />
                    </span>

                    <h2 className="mt-7 text-4xl font-semibold tracking-tight text-[#183B40] sm:text-5xl lg:text-6xl">
                        Our Dental Services
                    </h2>

                    <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-[#829395] sm:text-lg">
                        Complete dental care to help you maintain a healthy,
                        confident and beautiful smile.
                    </p>

                </div>

                {/* Service Cards */}
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">

                    {services.map((service) => (
                        <article
                            key={service.number}
                            className="group relative overflow-hidden rounded-[28px] border border-[#E3EBEC] bg-white shadow-sm transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-[#183B40]/10"
                        >

                            {/* Image */}
                            <div className="relative h-64 overflow-hidden sm:h-72">

                                <img
                                    src={service.image}
                                    alt={service.title}
                                    loading="lazy"
                                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                                />

                                <div className="absolute inset-0 bg-gradient-to-t from-[#183B40]/30 to-transparent" />

                                <span className="absolute right-5 top-5 rounded-full border border-white/30 bg-white/20 px-4 py-2 text-xs font-semibold tracking-widest text-white backdrop-blur-md">
                                    {service.number}
                                </span>

                                <div className="absolute -bottom-1 left-7 flex h-16 w-16 items-center justify-center rounded-2xl border-4 border-white bg-[#183B40] text-2xl text-white shadow-lg">
                                    {service.icon}
                                </div>

                            </div>

                            {/* Content */}
                            <div className="flex min-h-[270px] flex-col p-7 pt-10 sm:p-8 sm:pt-10">

                                <h3 className="text-2xl font-semibold tracking-tight text-[#183B40]">
                                    {service.title}
                                </h3>

                                <p className="mt-4 flex-grow text-sm leading-7 text-[#829395] sm:text-base">
                                    {service.description}
                                </p>

                                <Link
                                    to={`/register/${slug}`}
                                    className="group/link mt-7 inline-flex w-fit items-center gap-3 border-b border-[#91AEBB]/50 pb-2 text-sm font-semibold text-[#183B40] transition-colors hover:border-[#183B40] hover:text-[#668995]"
                                >
                                    Book a visit

                                    <span className="transition-transform duration-300 group-hover/link:translate-x-2">
                                        →
                                    </span>
                                </Link>

                            </div>

                        </article>
                    ))}

                </div>

            </div>
        </section>
    );
}

export default Services;
