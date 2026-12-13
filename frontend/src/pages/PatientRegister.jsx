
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

    return (
        <div className="min-h-screen flex bg-[#F5F7F8]">

            {/* Left side */}

            <div className="hidden lg:flex w-1/2 bg-[#91AEBB] p-16 flex-col justify-between text-white">

                <Link to="/" className="text-2xl font-semibold tracking-wide">
                    CLINIC<span className="text-[#DCE8EC]">FLOW</span>
                </Link>

                <div className="max-w-lg">

                    <span className="text-sm tracking-[3px] uppercase text-white/80">
                        PATIENT REGISTRATION
                    </span>

                    <h1 className="text-5xl font-semibold leading-tight mt-6">
                        Start Your Journey.
                        <span className="block text-[#E1EBEF]">
                            Smile With Confidence.
                        </span>
                    </h1>

                    <p className="text-lg text-white/85 mt-6 leading-relaxed">
                        Create your account and stay connected
                        with your dental care. Your healthier,
                        brighter smile starts here.
                    </p>

                    <div className="mt-10 space-y-5">

                        <div className="flex items-center gap-3">
                            <span className="flex items-center justify-center w-7 h-7 rounded-full bg-white/20">
                                ✓
                            </span>
                            Personalized dental care
                        </div>

                        <div className="flex items-center gap-3">
                            <span className="flex items-center justify-center w-7 h-7 rounded-full bg-white/20">
                                ✓
                            </span>
                            Easy appointment access
                        </div>

                        <div className="flex items-center gap-3">
                            <span className="flex items-center justify-center w-7 h-7 rounded-full bg-white/20">
                                ✓
                            </span>
                            A friendly professional team
                        </div>

                    </div>
                </div>

                <p className="text-sm text-white/70">
                    Professional care. Comfortable experience.
                </p>

            </div>

            {/* Right side */}

            <div className="flex-1 flex items-center justify-center p-6 sm:p-10">

                <div className="w-full max-w-md">

                    <div className="mb-8">

                        <Link
                            to="/"
                            className="lg:hidden text-2xl font-semibold text-[#91AEBB]"
                        >
                            CLINICFLOW
                        </Link>

                        <span className="text-xs font-semibold tracking-[2px] text-[#91AEBB] block mt-6">
                            CREATE YOUR ACCOUNT
                        </span>

                        <h2 className="text-3xl font-semibold text-[#263A43] mt-3">
                            Patient Registration
                        </h2>

                        <p className="text-gray-500 mt-3">
                            Fill in your details to create your patient account.
                        </p>

                        <div className="mt-5 rounded-xl border border-[#E5ECEF] bg-white px-4 py-3">
                            <p className="text-xs font-medium uppercase tracking-wider text-[#91AEBB]">
                                Registering with clinic
                            </p>
                            <p className="mt-1 font-semibold text-[#344750]">
                                {slug}
                            </p>
                        </div>

                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">

                        <div>
                            <label htmlFor="register-name" className="block text-sm font-medium text-[#344750] mb-2">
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
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white outline-none focus:border-[#91AEBB] focus:ring-2 focus:ring-[#91AEBB]/20"
                            />
                        </div>

                        <div>
                            <label htmlFor="register-phone" className="block text-sm font-medium text-[#344750] mb-2">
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
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white outline-none focus:border-[#91AEBB] focus:ring-2 focus:ring-[#91AEBB]/20"
                            />
                        </div>

                        <div>
                            <label htmlFor="register-email" className="block text-sm font-medium text-[#344750] mb-2">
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
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white outline-none focus:border-[#91AEBB] focus:ring-2 focus:ring-[#91AEBB]/20"
                            />
                        </div>

                        <div>
                            <label htmlFor="register-username" className="block text-sm font-medium text-[#344750] mb-2">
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
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white outline-none focus:border-[#91AEBB] focus:ring-2 focus:ring-[#91AEBB]/20"
                            />
                        </div>

                        <div>
                            <label htmlFor="register-password" className="block text-sm font-medium text-[#344750] mb-2">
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
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white outline-none focus:border-[#91AEBB] focus:ring-2 focus:ring-[#91AEBB]/20"
                            />
                            <p className="text-xs text-gray-400 mt-2">
                                Minimum 8 characters.
                            </p>
                        </div>

                        {error && (
                            <div className="text-sm text-red-600 bg-red-50 border border-red-100 p-3 rounded-lg">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 rounded-xl bg-[#91AEBB] text-white font-semibold hover:bg-[#7F9EAC] transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? "Creating account..." : "Create Account"}
                        </button>

                    </form>

                    <p className="text-center text-sm text-gray-500 mt-8">
                        Already have an account?{" "}
                        <Link
                            to={`/login/${slug}`}
                            className="text-[#718F9D] font-semibold hover:underline"
                        >
                            Sign In
                        </Link>
                    </p>

                    <Link
                        to="/"
                        className="block text-center text-sm text-gray-400 mt-6 hover:text-gray-600"
                    >
                        ← Back to Home
                    </Link>

                </div>

            </div>

        </div>
    );
}

export default PatientRegister;
