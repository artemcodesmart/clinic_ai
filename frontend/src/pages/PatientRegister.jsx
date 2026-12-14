
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

function PatientRegister() {
    const { slug } = useParams();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        username: "",
        email: "",
        password: "",
        name: "",
        phone: "",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (form.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        setLoading(true);

        try {
            await api.post(`/auth/patient-register/${slug}/`, form);
            navigate(`/login/${slug}`);
        } catch (error) {
            console.error("Registration error:", error.response?.data);

            const data = error.response?.data;

            if (data) {
                const firstError = Object.values(data)
                    .flat()
                    .find((message) => typeof message === "string");

                setError(firstError || "Registration failed. Please try again.");
            } else {
                setError("Unable to connect to the server. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    const inputClass =
        "w-full rounded-xl border border-[#DDE6E7] bg-white px-4 py-3.5 text-sm text-[#183B40] outline-none transition placeholder:text-[#A2B0B2] hover:border-[#B9CBCD] focus:border-[#91AEBB] focus:ring-4 focus:ring-[#91AEBB]/10";

    const labelClass =
        "mb-2 block text-sm font-medium text-[#344F52]";

    return (
        <div className="flex min-h-screen bg-[#F5F8F8]">

            {/* Left panel */}
            <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-[#183B40] p-12 text-white lg:flex xl:p-16">

                <div className="pointer-events-none absolute -right-40 top-20 h-[500px] w-[500px] rounded-full border border-white/10" />
                <div className="pointer-events-none absolute -right-20 top-40 h-[350px] w-[350px] rounded-full bg-[#91AEBB]/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-40 -left-40 h-[450px] w-[450px] rounded-full bg-[#91AEBB]/10 blur-3xl" />

                <Link
                    to="/"
                    className="relative z-10 text-2xl font-semibold tracking-tight"
                >
                    CLINIC<span className="text-[#91AEBB]">FLOW</span>
                </Link>

                <div className="relative z-10 max-w-xl">

                    <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#91AEBB]">
                        Patient registration
                    </span>

                    <h1 className="mt-7 text-5xl font-semibold leading-[1.12] tracking-tight xl:text-6xl">
                        Your journey to a
                        <span className="block text-[#91AEBB]">
                            healthier smile.
                        </span>
                    </h1>

                    <p className="mt-7 max-w-md text-base leading-8 text-white/60">
                        Create your personal account and make managing
                        your dental care simple. Your smile deserves
                        attention and care.
                    </p>

                    <div className="mt-12 space-y-6">

                        {[
                            "Personalized dental care",
                            "Easy appointment management",
                            "Professional medical team",
                        ].map((item, index) => (
                            <div key={item} className="flex items-center gap-4">
                                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-sm text-[#91AEBB]">
                                    0{index + 1}
                                </span>

                                <span className="text-sm text-white/80">
                                    {item}
                                </span>
                            </div>
                        ))}

                    </div>
                </div>

                <p className="relative z-10 text-xs tracking-wide text-white/40">
                    Professional care. Comfortable experience.
                </p>
            </div>

            {/* Registration form */}
            <div className="flex flex-1 items-center justify-center px-5 py-12 sm:px-10 lg:px-12">

                <div className="w-full max-w-md">

                    <Link
                        to="/"
                        className="text-xl font-semibold tracking-tight text-[#183B40] lg:hidden"
                    >
                        CLINIC<span className="text-[#91AEBB]">FLOW</span>
                    </Link>

                    <div className="mb-9 mt-10 lg:mt-0">

                        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#91AEBB]">
                            Create your account
                        </span>

                        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#183B40] sm:text-4xl">
                            Patient registration
                        </h2>

                        <p className="mt-3 text-sm leading-7 text-[#829395]">
                            Enter your details to create your personal account.
                        </p>

                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">

                        <div>
                            <label htmlFor="register-name" className={labelClass}>
                                Full Name
                            </label>

                            <input
                                id="register-name"
                                name="name"
                                placeholder="Enter your full name"
                                value={form.name}
                                onChange={handleChange}
                                autoComplete="name"
                                required
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label htmlFor="register-phone" className={labelClass}>
                                Phone Number
                            </label>

                            <input
                                id="register-phone"
                                name="phone"
                                type="tel"
                                placeholder="Enter your phone number"
                                value={form.phone}
                                onChange={handleChange}
                                autoComplete="tel"
                                required
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label htmlFor="register-email" className={labelClass}>
                                Email Address
                            </label>

                            <input
                                id="register-email"
                                name="email"
                                type="email"
                                placeholder="Enter your email"
                                value={form.email}
                                onChange={handleChange}
                                autoComplete="email"
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label htmlFor="register-username" className={labelClass}>
                                Username
                            </label>

                            <input
                                id="register-username"
                                name="username"
                                placeholder="Choose a username"
                                value={form.username}
                                onChange={handleChange}
                                autoComplete="username"
                                required
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label htmlFor="register-password" className={labelClass}>
                                Password
                            </label>

                            <input
                                id="register-password"
                                name="password"
                                type="password"
                                placeholder="Create a password"
                                value={form.password}
                                onChange={handleChange}
                                autoComplete="new-password"
                                required
                                className={inputClass}
                            />

                            <p className="mt-2 text-xs text-[#9AA8AA]">
                                Minimum 8 characters.
                            </p>
                        </div>

                        {error && (
                            <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#183B40] py-4 text-sm font-semibold text-white shadow-lg shadow-[#183B40]/10 transition duration-300 hover:-translate-y-0.5 hover:bg-[#27565B] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading ? "Creating account..." : "Create Account"}

                            {!loading && (
                                <span className="transition-transform group-hover:translate-x-1">
                                    →
                                </span>
                            )}
                        </button>

                    </form>

                    <div className="mt-8 border-t border-[#E1E9EA] pt-7 text-center">

                        <p className="text-sm text-[#829395]">
                            Already have an account?{" "}
                            <Link
                                to={`/login/${slug}`}
                                className="font-semibold text-[#527C84] transition hover:text-[#183B40]"
                            >
                                Sign In
                            </Link>
                        </p>

                        <Link
                            to="/"
                            className="mt-6 inline-block text-xs font-medium text-[#9AA8AA] transition hover:text-[#183B40]"
                        >
                            ← Back to Home
                        </Link>

                    </div>

                </div>
            </div>
        </div>
    );
}

export default PatientRegister;
