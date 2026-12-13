
import HeroEditor from "./HeroEditor";
import ServicesEditor from "./ServicesEditor";

function SectionEditor({
    section,
    index,
    assets,
    onUpdate,
    onDelete,
    onUpdateService,
    onAddService,
    onDeleteService,
    onUploadAsset,
    uploading,
}) {
    const update = (field, value) => {
        onUpdate(index, field, value);
    };

    const sectionTitle = {
        hero: "Hero section",
        services: "Services section",
    };

    return (
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
            <div className="flex flex-col gap-3 border-b border-gray-100 bg-gray-50/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                        Section {index + 1}
                    </p>
                    <h3 className="mt-1 text-base font-bold text-gray-900">
                        {sectionTitle[section.type] || section.type}
                    </h3>
                </div>

                <button
                    type="button"
                    className="self-start rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 sm:self-auto"
                    onClick={() => {
                        if (window.confirm("Удалить эту секцию?")) {
                            onDelete(index);
                        }
                    }}
                >
                    Удалить секцию
                </button>
            </div>

            <div className="p-4 sm:p-5">
                {section.type === "hero" && (
                    <HeroEditor
                        section={section}
                        assets={assets}
                        onUpdate={update}
                        onUploadAsset={onUploadAsset}
                        uploading={uploading}
                    />
                )}

                {section.type === "services" && (
                    <ServicesEditor
                        section={section}
                        index={index}
                        assets={assets}
                        onUpdate={update}
                        onUpdateService={onUpdateService}
                        onAddService={onAddService}
                        onDeleteService={onDeleteService}
                        onUploadAsset={onUploadAsset}
                        uploading={uploading}
                    />
                )}

                {!["hero", "services"].includes(section.type) && (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <label className="text-sm font-medium text-gray-700">
                            Заголовок
                            <input
                                value={section.title || ""}
                                onChange={(e) => update("title", e.target.value)}
                                className="mt-2 h-11 w-full rounded-xl border border-gray-200 px-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                            />
                        </label>

                        <label className="text-sm font-medium text-gray-700">
                            Подзаголовок
                            <input
                                value={section.subtitle || ""}
                                onChange={(e) => update("subtitle", e.target.value)}
                                className="mt-2 h-11 w-full rounded-xl border border-gray-200 px-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                            />
                        </label>

                        <label className="text-sm font-medium text-gray-700 md:col-span-2">
                            Описание
                            <textarea
                                value={section.description || ""}
                                onChange={(e) => update("description", e.target.value)}
                                rows={4}
                                className="mt-2 w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                            />
                        </label>
                    </div>
                )}
            </div>
        </div>
    );
}

export default SectionEditor;
