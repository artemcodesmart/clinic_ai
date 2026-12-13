
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import Header from "../components/Header";
import api from "../services/api";
import "./Contacts.css";

function Contacts() {
    const { slug } = useParams();

    const [clinic, setClinic] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchClinic = async () => {
            try {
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

    if (loading) return <p>Loading...</p>;
    if (error) return <p>{error}</p>;

    return (
        <div className="contacts-page">
            <Header clinic={clinic} slug={slug} />

            <main>
                <section className="contacts-hero">
                    <span className="contacts-label">GET IN TOUCH</span>

                    <h1>
                        We're here to
                        <span> help you smile.</span>
                    </h1>

                    <p>
                        Have a question or need to schedule an appointment?
                        Get in touch with our team. We'll be happy to help.
                    </p>
                </section>

                <section className="contacts-content">
                    <div className="contacts-info">

                        <div className="contact-card">
                            <div className="contact-icon">☎</div>
                            <div>
                                <h3>Phone</h3>
                                <p>Call us to schedule your visit.</p>
                                <span>{clinic.phone || "Phone not provided"}</span>
                            </div>
                        </div>

                        <div className="contact-card">
                            <div className="contact-icon">✉</div>
                            <div>
                                <h3>Email</h3>
                                <p>Send us your questions.</p>
                                <span>{clinic.email || "Email not provided"}</span>
                            </div>
                        </div>

                        <div className="contact-card">
                            <div className="contact-icon">⌖</div>
                            <div>
                                <h3>Our Location</h3>
                                <p>Visit our dental clinic.</p>
                                <span>{clinic.address || "Address not provided"}</span>
                            </div>
                        </div>

                    </div>

                    <div className="contacts-message">
                        <span className="contacts-label">CONTACT US</span>
                        <h2>Let's talk about your smile.</h2>

                        <p>
                            Our team is ready to answer your questions
                            and help you find the right treatment.
                        </p>

                        <div className="contacts-message-decoration">
                            <span>{clinic.name}</span>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default Contacts;
