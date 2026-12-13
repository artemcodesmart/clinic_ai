
import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";

function Login() {
    const { slug } = useParams();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const response = await api.post("/auth/login/", {
                username,
                password,
            });

            localStorage.setItem("access_token", response.data.access);
            localStorage.setItem("refresh_token", response.data.refresh);

            const me = await api.get("/auth/me/");

            // Проверяем принадлежность пациента клинике
            if (
                me.data.role === "patient" &&
                slug &&
                me.data.clinic?.slug !== slug
            ) {
                localStorage.removeItem("access_token");
                localStorage.removeItem("refresh_token");

                setError("This account does not belong to this clinic.");
                return;
            }

            localStorage.setItem("user_role", me.data.role);

            if (me.data.role === "admin") {
                window.location.href = "/admin/conversations";
            } else {
                window.location.href = "/patient";
            }

        } catch (error) {
            console.error("LOGIN ERROR:", error.response?.data);

            if (error.response?.status === 401) {
                setError("Incorrect username or password.");
            } else {
                setError("Unable to sign in. Please try again.");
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
                        {slug ? "PATIENT PORTAL" : "DENTAL MANAGEMENT PLATFORM"}
                    </span>

                    <h1 className="text-5xl font-semibold leading-tight mt-6">
                        {slug
                            ? "Your smile starts here."
                            : "Everything your clinic needs."}
                    </h1>

                    <p className="text-lg text-white/85 mt-6 leading-relaxed">
                        {slug
                            ? "Access your appointments and stay connected with your dental clinic."
                            : "Manage your clinic, connect with patients and organize appointments in one place."}
                    </p>

                </div>

                <p className="text-sm text-white/70">
                    One platform. Better clinic management.
                </p>

            </div>

            {/* Right side */}

            <div className="flex-1 flex items-center justify-center p-6">

                <div className="w-full max-w-md">

                    <div className="mb-10">

                        <Link
                            to="/"
                            className="lg:hidden text-2xl font-semibold text-[#91AEBB]"
                        >
                            CLINICFLOW
                        </Link>

                        <span className="text-xs font-semibold tracking-[2px] text-[#91AEBB] block mt-6">
                            WELCOME BACK
                        </span>

                        <h2 className="text-3xl font-semibold text-[#263A43] mt-3">
                            Sign in to your account
                        </h2>

                        <p className="text-gray-500 mt-3">
                            {slug
                                ? "Sign in to access your clinic account."
                                : "Enter your credentials to continue."}
                        </p>

                        {slug && (
                            <div className="mt-5 rounded-xl border border-[#E5ECEF] bg-white px-4 py-3">
                                <p className="text-xs font-medium uppercase tracking-wider text-[#91AEBB]">
                                    Clinic
                                </p>
                                <p className="mt-1 font-semibold text-[#344750]">
                                    {slug}
                                </p>
                            </div>
                        )}

                    </div>

                    <form onSubmit={handleLogin} className="space-y-5">

                        <div>
                            <label className="block text-sm font-medium text-[#344750] mb-2">
                                Username
                            </label>

                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Enter your username"
                                autoComplete="username"
                                required
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white outline-none focus:border-[#91AEBB] focus:ring-2 focus:ring-[#91AEBB]/20"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-[#344750] mb-2">
                                Password
                            </label>

                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                required
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white outline-none focus:border-[#91AEBB] focus:ring-2 focus:ring-[#91AEBB]/20"
                            />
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
                            {loading ? "Signing in..." : "Sign In"}
                        </button>

                    </form>

                    {slug && (
                        <p className="text-center text-sm text-gray-500 mt-8">
                            Don't have an account?{" "}
                            <Link
                                to={`/register/${slug}`}
                                className="text-[#718F9D] font-semibold hover:underline"
                            >
                                Create patient account
                            </Link>
                        </p>
                    )}

                    {!slug && (
                        <p className="text-center text-sm text-gray-500 mt-8">
                            Don't have an account?{" "}
                            <Link
                                to="/clinic/register"
                                className="text-[#718F9D] font-semibold hover:underline"
                            >
                                Register your clinic
                            </Link>
                        </p>
                    )}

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

export default Login;
