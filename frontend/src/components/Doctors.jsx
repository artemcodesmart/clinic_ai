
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
        }
    }, [slug]);

    return (
        <section
            id="doctors"
            className="bg-white px-5 py-20 sm:px-8 sm:py-24 lg:px-12"
        >
            <div className="mx-auto max-w-7xl">

                {/* Heading */}
                <div className="mx-auto mb-14 max-w-2xl text-center">

                    <span className="text-xs font-bold tracking-[2px] text-[#668995]">
                        MEET OUR TEAM
                    </span>

                    <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#123D35] sm:text-4xl lg:text-5xl">
                        Our Experienced Doctors
                    </h2>

                    <p className="mt-5 text-base leading-7 text-gray-500 sm:text-lg">
                        Meet our caring dental professionals dedicated
                        to making every visit comfortable.
                    </p>

                </div>

                {/* Loading */}
                {loading && (
                    <p className="py-12 text-center text-gray-500">
                        Loading doctors...
                    </p>
                )}

                {/* Error */}
                {!loading && error && (
                    <p className="py-12 text-center text-red-500">
                        {error}
                    </p>
                )}

                {/* Empty State */}
                {!loading && !error && doctors.length === 0 && (
                    <p className="py-12 text-center text-gray-500">
                        No doctors available at the moment.
                    </p>
                )}

                {/* Doctors Grid */}
                {!loading && !error && doctors.length > 0 && (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

                        {doctors.map((doctor) => {
                            const initials = doctor.name
                                .split(" ")
                                .map((part) => part[0])
                                .join("")
                                .slice(0, 2);

                            return (
                                <article
                                    key={doctor.id}
                                    className="group rounded-2xl border border-[#E5ECEE] bg-[#F8FAFA] p-7 text-center transition duration-300 hover:-translate-y-1 hover:border-[#B7C9CE] hover:bg-white hover:shadow-xl sm:p-8"
                                >

                                    {/* Doctor Avatar */}
                                    <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-[#EAF1F3] text-2xl font-bold text-[#668995] shadow-sm transition group-hover:bg-[#123D35] group-hover:text-white">
                                        {initials}
                                    </div>

                                    {/* Doctor Info */}
                                    <h3 className="mt-6 text-xl font-bold text-[#123D35]">
                                        {doctor.name}
                                    </h3>

                                    <p className="mt-2 text-sm font-medium text-[#668995]">
                                        {doctor.specialty || "Dental Specialist"}
                                    </p>

                                    {/* Booking */}
                                    <Link
                                        to={`/register/${slug}`}
                                        className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-[#123D35] px-6 py-3 font-semibold text-white transition hover:bg-[#1B5147]"
                                    >
                                        Book an appointment
                                        <span>→</span>
                                    </Link>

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
