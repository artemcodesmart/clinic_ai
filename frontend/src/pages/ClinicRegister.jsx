
import { useState } from "react";
import api from "../services/api";
import { useNavigate, Link } from "react-router-dom";

function ClinicRegister() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
        clinic_name: "",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await api.post("/auth/register/clinic/", formData);
            navigate("/login");
        } catch (err) {
            const data = err.response?.data;

            if (data && typeof data === "object") {
                const firstError = Object.values(data).flat()[0];
                setError(firstError || "Registration failed.");
            } else {
                setError("Unable to register your clinic.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F5F8F9] flex items-center justify-center p-4">
            <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl overflow-hidden grid md:grid-cols-2">

                {/* Left Side */}
                <div className="hidden md:flex flex-col justify-between bg-[#123D35] p-12 text-white">

                    <Link to="/" className="inline-block">
                        <h2 className="text-2xl font-bold tracking-wide">
                            DENTAL<span className="text-[#91AEBB]"> PLATFORM</span>
                        </h2>
                    </Link>

                    <div>
                        <h1 className="text-4xl font-bold leading-tight mb-6">
                            Manage Your Clinic in One Place.
                        </h1>

                        <p className="text-white/70 leading-relaxed">
                            Manage patient appointments, doctors, and your AI assistant
                            from one simple platform.
                        </p>
                    </div>

                    <p className="text-sm text-white/50">
                        © 2026 Dental Platform
                    </p>
                </div>

                {/* Right Side */}
                <div className="p-8 sm:p-12">

                    {/* Mobile Logo */}
                    <Link to="/" className="md:hidden inline-block mb-10">
                        <h2 className="text-xl font-bold tracking-wide text-[#123D35]">
                            DENTAL<span className="text-[#91AEBB]"> PLATFORM</span>
                        </h2>
                    </Link>

                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-[#123D35]">
                            Create Your Clinic
                        </h1>

                        <p className="text-gray-500 mt-2">
                            Register your clinic and get started.
                        </p>
                    </div>

                    {error && (
                        <div className="mb-5 p-3 rounded-xl bg-red-50 text-red-600 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Clinic Name
                            </label>

                            <input
                                type="text"
                                name="clinic_name"
                                value={formData.clinic_name}
                                onChange={handleChange}
                                required
                                placeholder="e.g. Dental Clinic"
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#91AEBB] focus:ring-2 focus:ring-[#91AEBB]/20"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Username
                            </label>

                            <input
                                type="text"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                required
                                placeholder="Enter username"
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#91AEBB] focus:ring-2 focus:ring-[#91AEBB]/20"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Email Address
                            </label>

                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                placeholder="example@email.com"
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#91AEBB] focus:ring-2 focus:ring-[#91AEBB]/20"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Password
                            </label>

                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                placeholder="Enter password"
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#91AEBB] focus:ring-2 focus:ring-[#91AEBB]/20"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 rounded-xl bg-[#123D35] text-white font-semibold hover:bg-[#1B5147] transition disabled:opacity-50"
                        >
                            {loading ? "Creating Account..." : "Create Clinic"}
                        </button>

                    </form>

                    <p className="text-center text-sm text-gray-500 mt-8">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="font-semibold text-[#123D35] hover:underline"
                        >
                            Sign In
                        </Link>
                    </p>

                </div>
            </div>
        </div>
    );
}

export default ClinicRegister;
