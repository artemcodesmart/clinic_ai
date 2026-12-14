
import { useState } from "react";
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

    const inputClass = `
        w-full h-13 px-4
        rounded-xl
        border border-[#DDE6E7]
        bg-white
        text-[#183B40]
        placeholder:text-[#A5B2B4]
        outline-none
        transition
        focus:border-[#91AEBB]
        focus:ring-4 focus:ring-[#91AEBB]/15
    `;

    return (
        <div className="min-h-screen bg-[#F5F8F8] flex items-center justify-center px-5 py-12">

            <div className="w-full max-w-[1050px] grid lg:grid-cols-2 bg-white rounded-[28px] overflow-hidden border border-[#E5ECEC] shadow-[0_20px_70px_rgba(24,59,64,0.07)]">

                {/* Left panel */}

                <div className="hidden lg:flex flex-col justify-between bg-[#183B40] p-14 text-white min-h-[650px]">

                    <Link to="/" className="text-2xl font-semibold tracking-tight">
                        CLINIC<span className="text-[#91AEBB]">FLOW</span>
                    </Link>

                    <div className="max-w-md">

                        <p className="text-xs font-semibold tracking-[3px] text-[#91AEBB] uppercase">
                            {slug ? "Patient portal" : "Dental management platform"}
                        </p>

                        <h1 className="mt-7 text-[46px] leading-[1.15] font-semibold tracking-tight">
                            {slug
                                ? "Your smile starts here."
                                : "Everything your clinic needs."}
                        </h1>

                        <p className="mt-6 text-base leading-8 text-white/65">
                            {slug
                                ? "Access your appointments and stay connected with your dental clinic."
                                : "Manage your clinic, connect with patients and organize appointments in one place."}
                        </p>

                        <div className="mt-10 w-16 h-[2px] bg-[#91AEBB]" />

                    </div>

                    <p className="text-xs tracking-wide text-white/40">
                        One platform. Better clinic management.
                    </p>

                </div>

                {/* Login form */}

                <div className="flex items-center justify-center px-6 py-12 sm:px-12 lg:px-14">

                    <div className="w-full max-w-[390px]">

                        <Link
                            to="/"
                            className="lg:hidden inline-block text-xl font-semibold tracking-tight text-[#183B40]"
                        >
                            CLINIC<span className="text-[#91AEBB]">FLOW</span>
                        </Link>

                        <div className="mb-10 mt-8 lg:mt-0">

                            <p className="text-xs font-semibold tracking-[2.5px] uppercase text-[#91AEBB]">
                                Welcome back
                            </p>

                            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#183B40]">
                                Sign in
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-[#829395]">
                                {slug
                                    ? "Sign in to access your clinic account."
                                    : "Enter your credentials to continue."}
                            </p>

                        </div>

                        <form onSubmit={handleLogin} className="space-y-6">

                            <div>
                                <label className="block mb-2 text-sm font-medium text-[#344F53]">
                                    Username
                                </label>

                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="Enter your username"
                                    autoComplete="username"
                                    required
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="block mb-2 text-sm font-medium text-[#344F53]">
                                    Password
                                </label>

                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                    className={inputClass}
                                />
                            </div>

                            {error && (
                                <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="
                                    w-full h-13 rounded-xl
                                    bg-[#183B40]
                                    text-white text-sm font-semibold
                                    transition duration-200
                                    hover:bg-[#28545A]
                                    disabled:opacity-50
                                    disabled:cursor-not-allowed
                                "
                            >
                                {loading ? "Signing in..." : "Sign In"}
                            </button>

                        </form>

                        <div className="mt-9 text-center text-sm text-[#829395]">

                            Don't have an account?{" "}

                            {slug ? (
                                <Link
                                    to={`/register/${slug}`}
                                    className="font-semibold text-[#527985] hover:text-[#183B40] transition"
                                >
                                    Create patient account
                                </Link>
                            ) : (
                                <Link
                                    to="/clinic/register"
                                    className="font-semibold text-[#527985] hover:text-[#183B40] transition"
                                >
                                    Register your clinic
                                </Link>
                            )}

                        </div>

                        <Link
                            to="/"
                            className="block mt-8 text-center text-xs text-[#A0ADAF] hover:text-[#183B40] transition"
                        >
                            ← Back to Home
                        </Link>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Login;
