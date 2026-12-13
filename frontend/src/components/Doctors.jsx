
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./Doctors.css";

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

    if (loading) return <p>Loading doctors...</p>;
    if (error) return <p>{error}</p>;

    return (
        <section className="doctors-section" id="doctors">
            <div className="doctors-container">
                <div className="doctors-heading">
                    <span>MEET OUR TEAM</span>
                    <h2>Our Experienced Doctors</h2>
                    <p>
                        Meet our caring dental professionals dedicated
                        to making every visit comfortable.
                    </p>
                </div>

                <div className="doctors-grid">
                    {doctors.map((doctor) => (
                        <article className="doctor-card" key={doctor.id}>
                            <div className="doctor-avatar">
                                {doctor.name
                                    .split(" ")
                                    .map((part) => part[0])
                                    .join("")
                                    .slice(0, 2)}
                            </div>

                            <h3>{doctor.name}</h3>
                            <p className="doctor-specialty">
                                {doctor.specialty}
                            </p>

                            <Link to={`/register/${slug}`}>
                                Book an appointment →
                            </Link>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default Doctors;
