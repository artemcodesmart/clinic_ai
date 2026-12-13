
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

        fetchClinic();
    }, [slug]);

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F5F8F9]">
                <p className="text-[#668995]">Loading clinic information...</p>
            </div>
        );
    }

    if (error || !clinic) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F5F8F9]">
                <p className="text-red-500">{error || "Clinic not found."}</p>
            </div>
        );
    }

    const contactItems = [
        {
            icon: "☎",
            title: "Phone",
            description: "Call us to schedule your visit.",
            value: clinic.phone || "Phone not provided",
        },
        {
            icon: "✉",
            title: "Email",
            description: "Send us your questions.",
            value: clinic.email || "Email not provided",
        },
        {
            icon: "⌖",
            title: "Our Location",
            description: "Visit our dental clinic.",
            value: clinic.address || "Address not provided",
        },
    ];

    return (
        <div className="min-h-screen bg-[#F5F8F9] text-[#123D35]">

            <Header clinic={clinic} slug={slug} />

            <main>

                {/* Hero */}
                <section className="bg-gradient-to-br from-[#EAF1F3] via-white to-[#F5F8F9] px-5 py-20 text-center sm:px-8 sm:py-24 lg:px-12">

                    <div className="mx-auto max-w-3xl">

                        <span className="text-xs font-bold tracking-[2px] text-[#668995]">
                            GET IN TOUCH
                        </span>

                        <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                            We're here to
                            <span className="block text-[#668995]">
                                help you smile.
                            </span>
                        </h1>

                        <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-gray-500 sm:text-lg">
                            Have a question or need to schedule an appointment?
                            Get in touch with our team. We'll be happy to help.
                        </p>

                    </div>
                </section>

                {/* Contact Content */}
                <section className="px-5 py-16 sm:px-8 sm:py-20 lg:px-12">

                    <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-2 lg:gap-12">

                        {/* Contact Information */}
                        <div className="space-y-5">

                            {contactItems.map((item) => (
                                <div
                                    key={item.title}
                                    className="flex items-start gap-5 rounded-2xl border border-[#E1E9EB] bg-white p-6 transition hover:border-[#B7C9CE] hover:shadow-md sm:p-8"
                                >

                                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#EAF1F3] text-2xl text-[#668995]">
                                        {item.icon}
                                    </div>

                                    <div className="min-w-0">
                                        <h3 className="text-lg font-bold text-[#123D35]">
                                            {item.title}
                                        </h3>

                                        <p className="mt-1 text-sm text-gray-500">
                                            {item.description}
                                        </p>

                                        <p className="mt-3 break-words font-semibold text-[#668995]">
                                            {item.value}
                                        </p>
                                    </div>

                                </div>
                            ))}

                        </div>

                        {/* Contact Message */}
                        <div className="relative flex min-h-[350px] flex-col justify-between overflow-hidden rounded-3xl bg-[#123D35] p-8 text-white sm:p-12">

                            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#91AEBB]/20 blur-3xl" />

                            <div className="relative z-10">

                                <span className="text-xs font-bold tracking-[2px] text-[#B7CDD4]">
                                    CONTACT US
                                </span>

                                <h2 className="mt-5 max-w-md text-3xl font-bold leading-tight sm:text-4xl">
                                    Let's talk about your smile.
                                </h2>

                                <p className="mt-6 max-w-md leading-8 text-white/70">
                                    Our team is ready to answer your questions
                                    and help you find the right treatment.
                                </p>

                            </div>

                            <div className="relative z-10 mt-12 border-t border-white/20 pt-6">
                                <span className="text-lg font-semibold tracking-wide text-[#B7CDD4]">
                                    {clinic.name}
                                </span>
                            </div>

                        </div>

                    </div>
                </section>

            </main>
        </div>
    );
}

export default Contacts;
