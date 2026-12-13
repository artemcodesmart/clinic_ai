import { Link } from "react-router-dom";

function PlatformHome() {
    return (
        <div className="min-h-screen bg-[#f8faf9] text-[#183b35]">

            <header className="flex items-center justify-between px-[8%] py-6 bg-white border-b border-gray-100">
                <Link to="/" className="text-2xl font-extrabold">
                    ✚ Dental Platform<span className="text-emerald-600"></span>
                </Link>

                <nav className="flex items-center gap-8">
                    <Link to="/clinics">Find a clinic</Link>
                    <Link to="/login">Login</Link>

                    <Link
                        to="/clinic/register"
                        className="rounded-lg bg-emerald-800 px-5 py-3 text-white hover:bg-emerald-900 transition"
                    >
                        Create your clinic
                    </Link>
                </nav>
            </header>

            <main>
                <section className="min-h-[540px] flex items-center bg-gradient-to-r from-emerald-50 to-white px-[8%] py-24">
                    <div className="max-w-3xl">
                        <span className="text-xs font-bold tracking-[2px] text-emerald-600">
                            THE FUTURE OF DENTAL CARE
                        </span>

                        <h1 className="mt-6 text-5xl font-bold leading-tight md:text-6xl">
                            Everything your dental clinic needs.
                            <span className="text-emerald-600">
                                {" "}All in one place.
                            </span>
                        </h1>

                        <p className="mt-6 max-w-xl text-lg leading-8 text-gray-500">
                            Manage appointments, connect with patients
                            and automate communication with AI.
                        </p>

                        <div className="mt-8 flex flex-wrap gap-4">
                            <Link
                                to="/clinic/register"
                                className="rounded-lg bg-emerald-800 px-6 py-4 font-semibold text-white hover:bg-emerald-900"
                            >
                                Create your clinic
                            </Link>

                            <Link
                                to="/clinics"
                                className="rounded-lg border border-emerald-200 bg-white px-6 py-4 font-semibold text-emerald-800"
                            >
                                Find a clinic →
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

        </div>
    );
}

export default PlatformHome;