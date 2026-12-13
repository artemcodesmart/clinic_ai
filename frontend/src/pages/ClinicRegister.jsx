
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
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError("");

        try {
            await api.post("/auth/register/", formData);
            navigate("/login");
        } catch (err) {
            console.log(err.response?.data);

            setError(
                err.response?.data?.detail ||
                "Registration failed. Please check your data."
            );
        } finally {
            setLoading(false);
        }
    };

    const fields = [
        {
            name: "username",
            label: "Username",
            placeholder: "Enter your username",
            type: "text",
            required: true,
        },
        {
            name: "email",
            label: "Email address",
            placeholder: "Enter your email",
            type: "email",
            required: false,
        },
        {
            name: "password",
            label: "Password",
            placeholder: "Create a password",
            type: "password",
            required: true,
        },
        {
            name: "clinic_name",
            label: "Clinic name",
            placeholder: "Enter your clinic name",
            type: "text",
            required: true,
        },
    ];

    return (
        <div className="min-h-screen bg-white flex flex-col lg:flex-row">

            {/* LEFT SIDE */}

            <section className="relative hidden lg:flex lg:w-1/2 xl:w-[55%] bg-[#263746] text-white flex-col justify-between p-12 xl:p-16 overflow-hidden">

                <div className="absolute w-[500px] h-[500px] rounded-full border border-white/10 -top-40 -right-40" />
                <div className="absolute w-[350px] h-[350px] rounded-full border border-white/10 bottom-[-100px] left-[-100px]" />

                <div className="relative z-10 flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-2xl">
                        ✚
                    </div>

                    <div>
                        <h2 className="text-2xl font-bold tracking-wider">
                            CLINIC<span className="text-[#91AEBB]]">1</span>
                        </h2>
                        <p className="text-sm text-white/60">
                            Dental Care Management
                        </p>
                    </div>
                </div>

                <div className="relative z-10 max-w-xl">

                    <span className="text-xs font-bold tracking-[3px] text-[#73D6B2]">
                        YOUR CLINIC. YOUR FUTURE.
                    </span>

                    <h1 className="text-5xl xl:text-6xl font-bold leading-tight mt-6">
                        Manage your clinic.
                        <span className="block text-[#73D6B2]">
                            Grow your business.
                        </span>
                    </h1>

                    <p className="text-white/65 text-lg leading-relaxed mt-6 max-w-lg">
                        Everything you need to manage your dental
                        practice in one powerful platform.
                    </p>

                    <div className="mt-12 space-y-8">

                        {[
                            {
                                icon: "📅",
                                title: "Online Bookings",
                                description: "Let patients book appointments anytime.",
                            },
                            {
                                icon: "✨",
                                title: "AI Receptionist",
                                description: "Automate communication with your patients.",
                            },
                            {
                                icon: "📈",
                                title: "Grow Your Practice",
                                description: "More patients. More appointments.",
                            },
                        ].map((item) => (
                            <div key={item.title} className="flex items-center gap-5">
                                <div className="w-12 h-12 shrink-0 rounded-xl bg-white/10 flex items-center justify-center text-xl">
                                    {item.icon}
                                </div>

                                <div>
                                    <h3 className="font-semibold text-lg">
                                        {item.title}
                                    </h3>
                                    <p className="text-sm text-white/55 mt-1">
                                        {item.description}
                                    </p>
                                </div>
                            </div>
                        ))}

                    </div>
                </div>

                <div className="relative z-10 flex justify-between text-xs text-white/40">
                    <span>© 2026 CLINIC1</span>
                    <span>Built for modern dental clinics</span>
                </div>

            </section>

            {/* RIGHT SIDE */}

            <section className="flex-1 flex items-center justify-center px-5 py-10 sm:px-10 lg:px-12 bg-[#F8FAF9]">

                <div className="w-full max-w-md">

                    <div className="lg:hidden flex items-center justify-center gap-3 mb-10">
                        <div className="w-11 h-11 rounded-xl bg-[#123D35] text-white flex items-center justify-center text-2xl">
                            ✚
                        </div>

                        <h2 className="text-2xl font-bold text-[#123D35]">
                            CLINIC<span className="text-[#35A982]">1</span>
                        </h2>
                    </div>

                    <div className="bg-white rounded-3xl p-7 sm:p-10 shadow-[0_15px_60px_rgba(0,0,0,0.05)] border border-gray-100">

                        <div className="w-14 h-14 rounded-2xl bg-[#EDF2F5] text-[#789BAA] flex items-center justify-center text-2xl mb-7">
                            ✚
                        </div>

                        <h2 className="text-3xl font-bold text-gray-900">
                            Register your clinic
                        </h2>

                        <p className="text-gray-500 mt-2 mb-8">
                            Create your account and get started
                        </p>

                        <form onSubmit={handleSubmit} className="space-y-5">

                            {fields.map((field) => (
                                <div key={field.name}>
                                    <label
                                        htmlFor={field.name}
                                        className="block text-sm font-semibold text-gray-700 mb-2"
                                    >
                                        {field.label}
                                    </label>

                                    <input
                                        id={field.name}
                                        type={field.type}
                                        name={field.name}
                                        placeholder={field.placeholder}
                                        value={formData[field.name]}
                                        onChange={handleChange}
                                        required={field.required}
                                        className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 placeholder:text-gray-400 outline-none transition-all focus:border-[#35A982] focus:ring-4 focus:ring-[#35A982]/10 focus:bg-white"
                                    />
                                </div>
                            ))}

                            {error && (
                                <div className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full h-13 rounded-xl bg-[#91AEBB] hover:bg-[#789BAA] text-white font-semibold transition-all duration-200 shadow-lg shadow-[#176B50]/15 disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                {loading
                                    ? "Creating your clinic..."
                                    : "✦  Create Clinic"}
                            </button>

                        </form>

                        <div className="mt-7 text-center text-sm text-gray-500">
                            Already have an account?{" "}
                            <Link
                                to="/login"
                                className="font-semibold text-[#789BAA] hover:text-[#526D82]"
                            >
                                Login
                            </Link>
                        </div>

                        <div className="mt-7 pt-6 border-t border-gray-100 flex items-center justify-center gap-2 text-xs text-gray-400">
                            <span>🔒</span>
                            Your information is securely protected
                        </div>

                    </div>

                    <p className="text-center text-xs text-gray-400 mt-6">
                        © 2026 CLINIC1 · Dental Care Platform
                    </p>

                </div>

            </section>

        </div>
    );
}

export default ClinicRegister;
