
function PatientHeader({ title, patientName }) {
    const initial = patientName?.charAt(0)?.toUpperCase() || "P";

    return (
        <header className="flex items-center justify-between border-b border-[#e8efeb] bg-white px-5 py-5 sm:px-8 lg:px-10">
            <div>
                <p className="text-xs font-medium text-[#91a49a]">
                    DENTAL CARE / PATIENT
                </p>

                <h1 className="mt-1 text-xl font-bold tracking-tight text-[#193b32] sm:text-2xl">
                    {title}
                </h1>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#eaf4ef] font-semibold text-[#477c69]">
                {initial}
            </div>
        </header>
    );
}

export default PatientHeader;
