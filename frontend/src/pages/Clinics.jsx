
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function Clinics() {
    const [clinics, setClinics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchClinics = async () => {
            try {
                const response = await api.get("/clinics/");
                setClinics(response.data.results ?? response.data);
            } catch (err) {
                console.error(err);
                setError("Unable to load clinics. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        fetchClinics();
    }, []);

    return (
        <div className="min-h-screen bg-[#F5F8F8] text-[#183B40]">

            {/* Header */}
            <header className="border-b border-[#E3EBEC] bg-white/90 backdrop-blur-xl">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">

                    <Link
                        to="/"
                        className="text-xl font-bold tracking-tight sm:text-2xl"
                    >
                        <span className="text-[#91AEBB]">✚</span>{" "}
                        Dental Platform
                    </Link>

                    <Link
                        to="/"
                        className="text-sm font-medium text-[#718487] transition hover:text-[#183B40]"
                    >
                        ← Back to Home
                    </Link>

                </div>
            </header>

            <main className="relative isolate overflow-hidden">

                {/* Background decoration */}
                <div className="pointer-events-none absolute -right-40 top-0 h-[500px] w-[500px] rounded-full bg-[#91AEBB]/10 blur-3xl" />

                <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-12">

                    {/* Heading */}
                    <div className="mb-14 max-w-3xl">

                        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#91AEBB]">
                            Find your dental clinic
                        </span>

                        <h1 className="mt-6 text-5xl font-semibold leading-[1.1] tracking-tight text-[#183B40] sm:text-6xl">
                            Find the right
                            <span className="block text-[#91AEBB]">
                                care for your smile.
                            </span>
                        </h1>

                        <p className="mt-7 max-w-xl text-base leading-8 text-[#829395] sm:text-lg">
                            Explore our dental clinics, discover their
                            services and find the right team for your
                            dental care.
                        </p>

                    </div>

                    {/* Loading */}
                    {loading && (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {[1, 2, 3].map((item) => (
                                <div
                                    key={item}
                                    className="animate-pulse rounded-3xl border border-[#E3EBEC] bg-white p-8"
                                >
                                    <div className="h-12 w-12 rounded-xl bg-[#EAF1F2]" />
                                    <div className="mt-7 h-5 w-2/3 rounded bg-[#EAF1F2]" />
                                    <div className="mt-3 h-4 w-1/2 rounded bg-[#F0F4F4]" />
                                    <div className="mt-10 h-4 w-1/3 rounded bg-[#EAF1F2]" />
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Error */}
                    {!loading && error && (
                        <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    {/* Empty state */}
                    {!loading && !error && clinics.length === 0 && (
                        <div className="rounded-3xl border border-[#E3EBEC] bg-white px-6 py-16 text-center">
                            <div className="text-3xl text-[#91AEBB]">
                                ✚
                            </div>

                            <h2 className="mt-5 text-xl font-semibold text-[#183B40]">
                                No clinics available yet
                            </h2>

                            <p className="mt-3 text-sm text-[#829395]">
                                Please check back later.
                            </p>
                        </div>
                    )}

                    {/* Clinics */}
                    {!loading && !error && clinics.length > 0 && (
                        <>
                            <div className="mb-7 flex items-center justify-between border-b border-[#DCE5E6] pb-5">
                                <h2 className="text-lg font-semibold text-[#183B40]">
                                    Available clinics
                                </h2>

                                <span className="text-sm text-[#829395]">
                                    {clinics.length}{" "}
                                    {clinics.length === 1 ? "clinic" : "clinics"}
                                </span>
                            </div>

                            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {clinics.map((clinic) => (
                                    <article
                                        key={clinic.slug}
                                        className="group flex flex-col rounded-3xl border border-[#E1E9EA] bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-[#B9CDD1] hover:shadow-xl hover:shadow-[#183B40]/5 sm:p-8"
                                    >
                                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF1F2] text-2xl text-[#668995] transition group-hover:bg-[#183B40] group-hover:text-white">
                                            ✚
                                        </div>

                                        <div className="mt-8 flex-1">
                                            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#91AEBB]">
                                                Dental clinic
                                            </span>

                                            <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#183B40]">
                                                {clinic.name}
                                            </h2>

                                            {clinic.address && (
                                                <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#829395]">
                                                    {clinic.address}
                                                </p>
                                            )}
                                        </div>

                                        <div className="mt-8 border-t border-[#E8EEEE] pt-6">
                                            <Link
                                                to={`/clinic/${clinic.slug}`}
                                                className="group/link inline-flex items-center gap-3 text-sm font-semibold text-[#527C84] transition hover:text-[#183B40]"
                                            >
                                                View clinic

                                                <span className="transition-transform group-hover/link:translate-x-1">
                                                    →
                                                </span>
                                            </Link>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </>
                    )}

                </div>
            </main>
        </div>
    );
}

export default Clinics;
