
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import Header from "../components/Header";
import api from "../services/api";

function Contacts() {
    const { slug } = useParams();

    const [clinic, setClinic] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchClinic = async () => {
            try {
                setLoading(true);

                const response = await api.get(`/clinics/${slug}/`);
                setClinic(response.data);
                setError("");
            } catch (err) {
                console.error("Clinic loading error:", err);
                setError("Clinic not found.");
            } finally {
                setLoading(false);
            }
        };

        if (slug) {
            fetchClinic();
        } else {
            setLoading(false);
            setError("Clinic not found.");
        }
    }, [slug]);

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F5F8F8]">
                <p className="text-sm text-[#829395]">
                    Loading clinic information...
                </p>
            </div>
        );
    }

    if (error || !clinic) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F5F8F8]">
                <p className="text-red-500">
                    {error || "Clinic not found."}
                </p>
            </div>
        );
    }

    const contactItems = [
        {
            number: "01",
            title: "Phone",
            value: clinic.phone || "Phone not provided",
            href: clinic.phone ? `tel:${clinic.phone}` : null,
        },
        {
            number: "02",
            title: "Email",
            value: clinic.email || "Email not provided",
            href: clinic.email ? `mailto:${clinic.email}` : null,
        },
        {
            number: "03",
            title: "Location",
            value: clinic.address || "Address not provided",
            href: null,
        },
    ];

    return (
        <div className="min-h-screen bg-[#F5F8F8] text-[#183B40]">
            <Header clinic={clinic} slug={slug} />

            <main>
                {/* Hero */}
                <section className="px-5 pb-16 pt-20 sm:px-8 sm:pb-20 sm:pt-28 lg:px-12">
                    <div className="mx-auto max-w-7xl">
                        <div className="max-w-3xl">
                            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#91AEBB]">
                                Get in touch
                            </span>

                            <h1 className="mt-6 text-5xl font-semibold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
                                We're here to
                                <span className="block text-[#91AEBB]">
                                    help you smile.
                                </span>
                            </h1>

                            <p className="mt-7 max-w-xl text-base leading-8 text-[#829395] sm:text-lg">
                                Have a question or need to schedule an
                                appointment? Our team is ready to help.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Contact details */}
                <section className="px-5 pb-24 sm:px-8 lg:px-12">
                    <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_0.85fr] lg:gap-20">

                        <div>
                            <div className="border-b border-[#DDE6E7] pb-5">
                                <h2 className="text-xl font-semibold">
                                    Contact information
                                </h2>
                                <p className="mt-2 text-sm text-[#829395]">
                                    Everything you need to reach us.
                                </p>
                            </div>

                            <div>
                                {contactItems.map((item) => (
                                    <div
                                        key={item.number}
                                        className="grid grid-cols-[42px_1fr] gap-4 border-b border-[#DDE6E7] py-7 sm:grid-cols-[55px_1fr]"
                                    >
                                        <span className="pt-1 text-xs font-medium tracking-wider text-[#91AEBB]">
                                            {item.number}
                                        </span>

                                        <div>
                                            <h3 className="text-base font-semibold">
                                                {item.title}
                                            </h3>

                                            {item.href ? (
                                                <a
                                                    href={item.href}
                                                    className="mt-2 inline-block break-words text-sm text-[#829395] transition hover:text-[#183B40] sm:text-base"
                                                >
                                                    {item.value}
                                                </a>
                                            ) : (
                                                <p className="mt-2 break-words text-sm text-[#829395] sm:text-base">
                                                    {item.value}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Clinic information */}
                        <div className="flex min-h-[360px] flex-col justify-between rounded-[28px] bg-[#183B40] p-8 text-white sm:p-10 lg:p-12">
                            <div>
                                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#91AEBB]">
                                    Your dental clinic
                                </span>

                                <h2 className="mt-8 text-3xl font-semibold leading-tight sm:text-4xl">
                                    A healthier smile starts with a conversation.
                                </h2>

                                <p className="mt-6 max-w-sm text-sm leading-7 text-white/60">
                                    Get in touch with our team. We'll be happy
                                    to answer your questions and help you
                                    plan your visit.
                                </p>
                            </div>

                            <div className="mt-16 border-t border-white/15 pt-6">
                                <p className="text-xs uppercase tracking-wider text-white/40">
                                    Clinic
                                </p>
                                <p className="mt-2 text-xl font-medium">
                                    {clinic.name}
                                </p>
                            </div>
                        </div>

                    </div>
                </section>
            </main>
        </div>
    );
}

export default Contacts;
