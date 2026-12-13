
function HeroEditor({
    section,
    assets,
    onUpdate,
    onUploadAsset,
    uploading,
}) {
    const imageId =
        typeof section.image === "object"
            ? section.image?.id || ""
            : section.image || "";

    const inputClass =
        "mt-2 h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

    const labelClass = "block text-sm font-medium text-gray-700";

    return (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <label className={labelClass}>
                Заголовок
                <input
                    value={section.title || ""}
                    onChange={(e) => onUpdate("title", e.target.value)}
                    className={inputClass}
                />
            </label>

            <label className={labelClass}>
                Подзаголовок
                <input
                    value={section.subtitle || ""}
                    onChange={(e) => onUpdate("subtitle", e.target.value)}
                    className={inputClass}
                />
            </label>

            <label className={`${labelClass} md:col-span-2`}>
                Описание
                <textarea
                    value={section.description || ""}
                    onChange={(e) => onUpdate("description", e.target.value)}
                    rows={4}
                    className="mt-2 w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
            </label>

            <label className={labelClass}>
                Текст кнопки
                <input
                    value={section.button_text || ""}
                    onChange={(e) => onUpdate("button_text", e.target.value)}
                    className={inputClass}
                />
            </label>

            <label className={labelClass}>
                Стиль Hero
                <select
                    value={section.variant || "modern"}
                    onChange={(e) => onUpdate("variant", e.target.value)}
                    className={inputClass}
                >
                    <option value="modern">Modern</option>
                    <option value="classic">Classic</option>
                    <option value="minimal">Minimal</option>
                </select>
            </label>

            <label className={`${labelClass} md:col-span-2`}>
                Изображение
                <select
                    value={imageId}
                    onChange={(e) => onUpdate("image", e.target.value)}
                    className={inputClass}
                >
                    <option value="">Изображение по умолчанию</option>
                    {assets.map((asset) => (
                        <option key={asset.id} value={asset.id}>
                            {asset.name}
                        </option>
                    ))}
                </select>
            </label>

            <label className="flex cursor-pointer flex-col gap-2 rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4 text-sm font-medium text-gray-700 transition hover:border-emerald-400 hover:bg-emerald-50/30 md:col-span-2">
                <span>Загрузить новое изображение</span>
                <span className="text-xs font-normal text-gray-400">
                    Выберите изображение с вашего компьютера
                </span>

                <input
                    type="file"
                    accept="image/*"
                    disabled={uploading}
                    className="block w-full text-xs text-gray-500 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-100 file:px-4 file:py-2 file:font-semibold file:text-emerald-800 hover:file:bg-emerald-200"
                    onChange={async (e) => {
                        const asset = await onUploadAsset(e.target.files?.[0]);

                        if (asset) {
                            onUpdate("image", asset.id);
                        }

                        e.target.value = "";
                    }}
                />
            </label>
        </div>
    );
}

export default HeroEditor;
