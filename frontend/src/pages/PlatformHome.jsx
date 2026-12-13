
import { Link } from "react-router-dom";

function PlatformHome() {
    return (
        <div className="min-h-screen overflow-x-hidden bg-[#F5F8F9] text-[#123D35]">

            {/* Header */}
            <header className="border-b border-gray-100 bg-white">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12 lg:py-6">

                    <Link
                        to="/"
                        className="shrink-0 text-xl font-extrabold tracking-tight sm:text-2xl"
                    >
                        <span className="text-[#91AEBB]">✚</span> Dental Platform
                    </Link>

                    <nav className="flex items-center gap-3 text-sm font-medium sm:gap-6 lg:gap-8">
                        <Link
                            to="/clinics"
                            className="hidden text-gray-600 transition hover:text-[#123D35] sm:block"
                        >
                            Find a clinic
                        </Link>




                    </nav>
                </div>
            </header>

            {/* Hero */}
            <main>
                <section className="flex min-h-[480px] items-center bg-gradient-to-br from-[#EAF1F3] via-white to-[#F5F8F9] px-5 py-20 sm:min-h-[540px] sm:px-8 sm:py-24 lg:px-12">

                    <div className="mx-auto w-full max-w-7xl">
                        <div className="max-w-3xl">

                            <span className="inline-block text-[10px] font-bold tracking-[2px] text-[#668995] sm:text-xs">
                                THE FUTURE OF DENTAL CARE
                            </span>

                            <h1 className="mt-5 text-4xl font-bold leading-[1.15] tracking-tight sm:mt-6 sm:text-5xl md:text-6xl">
                                Everything your dental clinic needs.
                                <span className="block text-[#668995]">
                                    All in one place.
                                </span>
                            </h1>

                            <p className="mt-5 max-w-xl text-base leading-7 text-gray-500 sm:mt-6 sm:text-lg sm:leading-8">
                                Manage appointments, connect with patients
                                and automate communication with AI.
                            </p>

                            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:gap-4">
                                <Link
                                    to="/clinic/register"
                                    className="flex min-h-12 items-center justify-center rounded-lg bg-[#123D35] px-6 py-3.5 text-center font-semibold text-white transition hover:bg-[#1B5147]"
                                >
                                    Create your clinic
                                </Link>

                                <Link
                                    to="/clinics"
                                    className="flex min-h-12 items-center justify-center rounded-lg border border-[#B7C9CE] bg-white px-6 py-3.5 text-center font-semibold text-[#123D35] transition hover:bg-[#EAF1F3]"
                                >
                                    Find a clinic →
                                </Link>
                            </div>

                        </div>
                    </div>
                </section>
            </main>

        </div>
    );
}

export default PlatformHome;
