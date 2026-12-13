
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
        <div className="min-h-screen bg-gray-50">
            <header className="flex items-center justify-between border-b bg-white px-6 py-5 md:px-16">
                <Link to="/" className="text-2xl font-bold text-emerald-900">
                    Dental Platform
                </Link>


            </header>

            <main className="mx-auto max-w-6xl px-6 py-16">
                <div className="mb-10">
                    <p className="text-sm font-bold uppercase tracking-widest text-emerald-600">
                        Find your dental clinic
                    </p>

                    <h1 className="mt-3 text-4xl font-bold text-gray-900">
                        Explore our clinics
                    </h1>

                    <p className="mt-3 text-gray-500">
                        Choose a clinic to explore its doctors and available services.
                    </p>
                </div>

                {loading && (
                    <p className="text-gray-500">Loading clinics...</p>
                )}

                {error && (
                    <p className="text-red-600">{error}</p>
                )}

                {!loading && !error && clinics.length === 0 && (
                    <p className="text-gray-500">
                        No clinics are available yet.
                    </p>
                )}

                {!loading && !error && clinics.length > 0 && (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {clinics.map((clinic) => (
                            <article
                                key={clinic.slug}
                                className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                            >
                                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-2xl">
                                    ✚
                                </div>

                                <h2 className="text-xl font-bold text-gray-900">
                                    {clinic.name}
                                </h2>

                                <p className="mt-2 text-sm text-gray-500">
                                    Dental clinic
                                </p>

                                <Link
                                    to={`/clinic/${clinic.slug}`}
                                    className="mt-6 inline-flex font-semibold text-emerald-700 hover:text-emerald-900"
                                >
                                    View clinic →
                                </Link>
                            </article>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}

export default Clinics;
