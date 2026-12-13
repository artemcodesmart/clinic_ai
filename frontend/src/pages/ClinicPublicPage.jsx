
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import api from "../services/api";

import Header from "../components/Header";
import Hero from "../components/Hero";
import Services from "../components/Services";
import Doctors from "../components/Doctors";
import About from "../components/About";

function ClinicPublicPage() {
    const { slug } = useParams();

    const [clinic, setClinic] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchClinic = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get(`/clinics/${slug}/`);
                setClinic(response.data);
            } catch (err) {
                console.error("Clinic loading error:", err);
                setError("Clinic not found.");
            } finally {
                setLoading(false);
            }
        };

        fetchClinic();
    }, [slug]);

    if (loading) return <p>Loading clinic...</p>;
    if (error) return <p>{error}</p>;

    const branding = clinic.branding || {};

    const homePage = clinic.pages?.find(
        (page) => page.slug === "home"
    );

    const sections = homePage?.sections || [];

    const heroSection = sections.find(
        (section) => section.type === "hero"
    );

    const clinicStyles = {
        "--clinic-primary": branding.colors?.primary || "#224087",
        "--clinic-secondary": branding.colors?.secondary || "#2a63df",
        "--clinic-background": branding.colors?.background || "#ffffff",
        "--clinic-font-family": branding.typography?.font_family || "Inter",
        "--clinic-heading-size": branding.typography?.heading_size || "48px",
        "--clinic-border-radius": branding.global_styles?.border_radius || "12px",
    };

    return (
        <div className="home-page" style={clinicStyles}>
            <Header clinic={clinic} slug={slug} />

            <main>
                <Hero
                    slug={slug}
                    clinic={clinic}
                    section={heroSection}
                />

                <Services slug={slug} />
                <Doctors slug={slug} />
                <About slug={slug} clinic={clinic} />
            </main>
        </div>
    );
}

export default ClinicPublicPage;
