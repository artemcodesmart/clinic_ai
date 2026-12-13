
import SectionEditor from "./SectionEditor";

function PageEditor({
    page,
    assets,
    onUpdatePage,
    onUpdateSection,
    onAddSection,
    onDeleteSection,
    onUpdateService,
    onAddService,
    onDeleteService,
    onUploadAsset,
    uploading,
}) {
    const sections = page.sections || [];

    return (
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-900">
                    Настройки страницы
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                    Управляйте содержимым выбранной страницы.
                </p>
            </div>

            <label className="block max-w-xl">
                <span className="mb-2 block text-sm font-medium text-gray-700">
                    Название страницы
                </span>
                <input
                    type="text"
                    value={page.title || ""}
                    onChange={(e) => onUpdatePage("title", e.target.value)}
                    className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
            </label>

            <div className="mt-8 flex flex-col gap-3 border-b border-gray-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h3 className="text-base font-bold text-gray-900">
                        Секции страницы
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                        Добавляйте и редактируйте блоки сайта.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => onAddSection("hero")}
                        className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                    >
                        + Hero
                    </button>

                    <button
                        type="button"
                        onClick={() => onAddSection("services")}
                        className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
                    >
                        + Services
                    </button>
                </div>
            </div>

            {sections.length === 0 ? (
                <div className="mt-5 rounded-xl border border-dashed border-gray-300 bg-gray-50 px-5 py-10 text-center">
                    <p className="text-sm font-medium text-gray-700">
                        На этой странице пока нет секций.
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                        Добавьте Hero или Services, чтобы начать редактирование.
                    </p>
                </div>
            ) : (
                <div className="mt-5 space-y-5">
                    {sections.map((section, index) => (
                        <SectionEditor
                            key={`${page.id}-${index}`}
                            section={section}
                            index={index}
                            assets={assets}
                            onUpdate={onUpdateSection}
                            onDelete={onDeleteSection}
                            onUpdateService={onUpdateService}
                            onAddService={onAddService}
                            onDeleteService={onDeleteService}
                            onUploadAsset={onUploadAsset}
                            uploading={uploading}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}

export default PageEditor;
