
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function Doctors({ slug }) {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                setLoading(true);

                const response = await api.get(
                    `/clinics/${slug}/doctors/`
                );

                setDoctors(response.data.results ?? response.data);
                setError("");
            } catch (err) {
                console.error("Doctors loading error:", err);
                setError("Unable to load doctors.");
            } finally {
                setLoading(false);
            }
        };

        if (slug) {
            fetchDoctors();
        } else {
            setDoctors([]);
            setLoading(false);
        }
    }, [slug]);

    return (
        <section
            id="doctors"
            className="relative overflow-hidden bg-[#F5F8F8] px-5 py-24 sm:px-8 lg:px-12 lg:py-32"
        >
            <div className="pointer-events-none absolute -right-40 top-0 h-96 w-96 rounded-full bg-[#91AEBB]/10 blur-3xl" />

            <div className="relative mx-auto max-w-7xl">

                {/* Heading */}
                <div className="mx-auto mb-16 max-w-2xl text-center">

                    <span className="inline-flex items-center gap-3 rounded-full border border-[#DCE6E7] bg-white px-5 py-2 text-[10px] font-bold tracking-[2.5px] text-[#668995]">
                        <span className="h-px w-5 bg-[#91AEBB]" />
                        MEET OUR TEAM
                        <span className="h-px w-5 bg-[#91AEBB]" />
                    </span>

                    <h2 className="mt-7 text-4xl font-semibold tracking-tight text-[#183B40] sm:text-5xl lg:text-6xl">
                        Meet Our Doctors
                    </h2>

                    <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-[#829395] sm:text-lg">
                        Experienced professionals committed to your
                        dental health, comfort and confident smile.
                    </p>

                </div>

                {/* Loading */}
                {loading && (
                    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3].map((item) => (
                            <div
                                key={item}
                                className="animate-pulse rounded-[28px] border border-[#E3EBEC] bg-white p-8"
                            >
                                <div className="mx-auto h-32 w-32 rounded-full bg-[#EAF1F2]" />
                                <div className="mx-auto mt-7 h-5 w-40 rounded-lg bg-[#EAF1F2]" />
                                <div className="mx-auto mt-4 h-4 w-28 rounded-lg bg-[#EAF1F2]" />
                                <div className="mx-auto mt-8 h-12 w-44 rounded-xl bg-[#EAF1F2]" />
                            </div>
                        ))}
                    </div>
                )}

                {/* Error */}
                {!loading && error && (
                    <div className="rounded-2xl border border-red-100 bg-white p-10 text-center text-sm text-red-500">
                        {error}
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && doctors.length === 0 && (
                    <div className="rounded-3xl border border-[#E3EBEC] bg-white px-6 py-16 text-center">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF1F2] text-2xl text-[#668995]">
                            ✦
                        </div>

                        <h3 className="mt-6 text-xl font-semibold text-[#183B40]">
                            Our team is growing
                        </h3>

                        <p className="mt-3 text-sm text-[#829395]">
                            No doctors available at the moment.
                        </p>
                    </div>
                )}

                {/* Doctors Grid */}
                {!loading && !error && doctors.length > 0 && (
                    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">

                        {doctors.map((doctor, index) => {
                            const initials = doctor.name
                                .split(" ")
                                .map((part) => part[0])
                                .join("")
                                .slice(0, 2)
                                .toUpperCase();

                            return (
                                <article
                                    key={doctor.id}
                                    className="group relative overflow-hidden rounded-[28px] border border-[#E3EBEC] bg-white p-7 text-center shadow-sm transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-[#183B40]/10 sm:p-9"
                                >

                                    {/* Decorative Background */}
                                    <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-br from-[#EAF1F2] to-[#F8FAFA]" />

                                    <div className="relative">

                                        {/* Doctor Avatar */}
                                        <div className="relative mx-auto flex h-32 w-32 items-center justify-center rounded-full border-[6px] border-white bg-[#183B40] shadow-xl shadow-[#183B40]/15 transition-transform duration-500 group-hover:scale-105">

                                            <div className="absolute inset-1 rounded-full border border-white/20" />

                                            <span className="text-3xl font-semibold tracking-wider text-white">
                                                {initials}
                                            </span>
                                        </div>

                                        {/* Doctor Info */}
                                        <div className="mt-8">

                                            <span className="inline-block rounded-full bg-[#EAF1F2] px-4 py-2 text-[10px] font-bold uppercase tracking-[1.5px] text-[#668995]">
                                                {doctor.specialty || "Dental Specialist"}
                                            </span>

                                            <h3 className="mt-5 text-2xl font-semibold tracking-tight text-[#183B40]">
                                                {doctor.name}
                                            </h3>

                                            <p className="mt-3 text-sm leading-7 text-[#829395]">
                                                Dedicated to providing professional care and helping every patient smile with confidence.
                                            </p>

                                        </div>

                                        {/* Booking */}
                                        <Link
                                            to={`/register/${slug}`}
                                            className="group/button mt-8 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-[#183B40] px-6 text-sm font-semibold text-white transition-all duration-300 hover:bg-[#27565B]"
                                        >
                                            Book an appointment

                                            <span className="transition-transform duration-300 group-hover/button:translate-x-1">
                                                →
                                            </span>
                                        </Link>

                                    </div>
                                </article>
                            );
                        })}

                    </div>
                )}

            </div>
        </section>
    );
}

export default Doctors;
