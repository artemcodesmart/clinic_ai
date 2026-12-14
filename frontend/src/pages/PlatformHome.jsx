
import { Link } from "react-router-dom";

function PlatformHome() {
    return (
        <div className="min-h-screen overflow-x-hidden bg-[#F5F8F8] text-[#183B40]">

            {/* Header */}
            <header className="relative z-20 border-b border-[#E3EBEC] bg-white/90 backdrop-blur-xl">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">

                    <Link
                        to="/"
                        className="text-xl font-bold tracking-tight sm:text-2xl"
                    >
                        <span className="text-[#91AEBB]">✚</span>{" "}
                        Dental Platform
                    </Link>

                    <nav className="flex items-center gap-5 sm:gap-8">
                        <Link
                            to="/clinics"
                            className="text-sm font-medium text-[#718487] transition hover:text-[#183B40]"
                        >
                            Find a clinic
                        </Link>

                        <Link
                            to="/clinic/register"
                            className="rounded-xl bg-[#183B40] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#27565B] sm:px-6"
                        >
                            Get Started
                        </Link>
                    </nav>

                </div>
            </header>

            {/* Hero */}
            <main>
                <section className="relative isolate overflow-hidden bg-[#F5F8F8]">

                    {/* Background decoration */}
                    <div className="pointer-events-none absolute -right-40 -top-40 h-[600px] w-[600px] rounded-full bg-[#91AEBB]/10 blur-3xl" />

                    <div className="pointer-events-none absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-[#DCE8E9]/70 blur-3xl" />

                    <div className="relative mx-auto flex min-h-[650px] max-w-7xl items-center px-5 py-24 sm:px-8 sm:py-28 lg:min-h-[760px] lg:px-12">

                        <div className="max-w-4xl">

                            <div className="inline-flex items-center gap-3 rounded-full border border-[#D8E3E5] bg-white/80 px-4 py-2">
                                <span className="h-2 w-2 rounded-full bg-[#91AEBB]" />

                                <span className="text-[10px] font-bold uppercase tracking-[2.5px] text-[#668995] sm:text-xs">
                                    The future of dental care
                                </span>
                            </div>

                            <h1 className="mt-8 text-5xl font-semibold leading-[1.08] tracking-[-2px] text-[#183B40] sm:text-6xl md:text-7xl lg:text-[82px]">
                                Everything your
                                <span className="block">
                                    dental clinic needs.
                                </span>

                                <span className="block text-[#91AEBB]">
                                    All in one place.
                                </span>
                            </h1>

                            <p className="mt-8 max-w-2xl text-base leading-8 text-[#718487] sm:text-lg">
                                Manage appointments, connect with patients
                                and simplify your daily workflow with
                                intelligent AI-powered tools.
                            </p>

                            {/* Actions */}
                            <div className="mt-10 flex flex-col gap-4 sm:flex-row">

                                <Link
                                    to="/clinic/register"
                                    className="group flex min-h-14 items-center justify-center gap-4 rounded-2xl bg-[#183B40] px-8 text-sm font-semibold text-white shadow-lg shadow-[#183B40]/15 transition duration-300 hover:-translate-y-1 hover:bg-[#27565B] hover:shadow-xl"
                                >
                                    Create your clinic

                                    <span className="transition-transform duration-300 group-hover:translate-x-1">
                                        →
                                    </span>
                                </Link>

                                <Link
                                    to="/clinics"
                                    className="flex min-h-14 items-center justify-center gap-3 rounded-2xl border border-[#D5E0E1] bg-white/80 px-8 text-sm font-semibold text-[#183B40] transition duration-300 hover:-translate-y-1 hover:border-[#91AEBB] hover:bg-white"
                                >
                                    Find a clinic
                                    <span>↗</span>
                                </Link>

                            </div>

                            {/* Features */}
                            <div className="mt-20 grid max-w-3xl grid-cols-1 gap-7 border-t border-[#DCE5E6] pt-8 sm:grid-cols-3 sm:gap-8">

                                <div>
                                    <span className="text-sm font-semibold text-[#183B40]">
                                        01 / Appointments
                                    </span>

                                    <p className="mt-2 text-sm leading-6 text-[#829395]">
                                        Organize and manage patient visits.
                                    </p>
                                </div>

                                <div>
                                    <span className="text-sm font-semibold text-[#183B40]">
                                        02 / Communication
                                    </span>

                                    <p className="mt-2 text-sm leading-6 text-[#829395]">
                                        Stay connected with your patients.
                                    </p>
                                </div>

                                <div>
                                    <span className="text-sm font-semibold text-[#183B40]">
                                        03 / AI Assistant
                                    </span>

                                    <p className="mt-2 text-sm leading-6 text-[#829395]">
                                        Simplify everyday clinic workflows.
                                    </p>
                                </div>

                            </div>

                        </div>
                    </div>
                </section>
            </main>

        </div>
    );
}

export default PlatformHome;
