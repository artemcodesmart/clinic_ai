
function WebsiteHeader({
    clinicName,
    saving,
    publishing,
    onSave,
    onPublish,
}) {
    return (
        <header className="flex flex-col gap-4 border-b border-gray-200 bg-white px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                    Website management
                </p>

                <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                    Website Builder
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    {clinicName || "Управление сайтом клиники"}
                </p>
            </div>

            <div className="flex flex-wrap gap-3">
                <button
                    type="button"
                    onClick={onSave}
                    disabled={saving || publishing}
                    className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {saving ? "Сохранение..." : "Сохранить"}
                </button>

                <button
                    type="button"
                    onClick={onPublish}
                    disabled={saving || publishing}
                    className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {publishing ? "Публикация..." : "Опубликовать"}
                </button>
            </div>
        </header>
    );
}

export default WebsiteHeader;
