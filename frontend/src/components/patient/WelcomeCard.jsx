function WelcomeCard({ firstName, onBookAppointment }) {
    return (
        <section className="relative overflow-hidden rounded-3xl bg-[#dcece3] p-7 sm:p-10">
            <div className="relative z-10 max-w-xl">
                <p className="text-[10px] font-bold tracking-[0.2em] text-[#648875]">
                    YOUR HEALTH IS OUR PRIORITY
                </p>

                <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-[#193b32] sm:text-4xl">
                    Hello, {firstName}!
                </h2>

                <p className="mt-4 max-w-md text-sm leading-6 text-[#587769]">
                    Manage your appointments, keep track of your visit
                    history, and get assistance from our virtual
                    assistant.
                </p>

                <button
                    onClick={onBookAppointment}
                    className="mt-7 rounded-xl bg-[#477c69] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#356653]"
                >
                    Book an Appointment →
                </button>
            </div>

            <div className="pointer-events-none absolute -right-10 -top-16 hidden h-80 w-80 items-center justify-center rounded-full border-[35px] border-white/30 text-[120px] text-[#477c69]/20 md:flex">
                ✚
            </div>
        </section>
    );
}

export default WelcomeCard;