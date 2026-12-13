
function BrandingEditor({
    branding,
    onUpdate,
    onUpdateGroup,
    onUploadLogo,
    uploading,
}) {
    return (
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-900">
                    Брендинг клиники
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                    Настройте внешний вид сайта вашей клиники.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
                    Основной цвет
                    <div className="flex h-11 items-center gap-3 rounded-xl border border-gray-200 px-3">
                        <input
                            type="color"
                            value={branding.colors?.primary || "#224087"}
                            onChange={(e) =>
                                onUpdateGroup("colors", "primary", e.target.value)
                            }
                            className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent"
                        />
                        <span className="text-sm text-gray-500">
                            {branding.colors?.primary || "#224087"}
                        </span>
                    </div>
                </label>

                <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
                    Дополнительный цвет
                    <div className="flex h-11 items-center gap-3 rounded-xl border border-gray-200 px-3">
                        <input
                            type="color"
                            value={branding.colors?.secondary || "#2a63df"}
                            onChange={(e) =>
                                onUpdateGroup("colors", "secondary", e.target.value)
                            }
                            className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent"
                        />
                        <span className="text-sm text-gray-500">
                            {branding.colors?.secondary || "#2a63df"}
                        </span>
                    </div>
                </label>

                <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
                    Цвет фона
                    <div className="flex h-11 items-center gap-3 rounded-xl border border-gray-200 px-3">
                        <input
                            type="color"
                            value={branding.colors?.background || "#ffffff"}
                            onChange={(e) =>
                                onUpdateGroup("colors", "background", e.target.value)
                            }
                            className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent"
                        />
                        <span className="text-sm text-gray-500">
                            {branding.colors?.background || "#ffffff"}
                        </span>
                    </div>
                </label>

                <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
                    Шрифт
                    <select
                        value={branding.typography?.font_family || "Inter"}
                        onChange={(e) =>
                            onUpdateGroup("typography", "font_family", e.target.value)
                        }
                        className="h-11 rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                    >
                        <option value="Inter">Inter</option>
                        <option value="Arial">Arial</option>
                        <option value="Roboto">Roboto</option>
                        <option value="Poppins">Poppins</option>
                    </select>
                </label>

                <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
                    Размер заголовка
                    <input
                        type="text"
                        value={branding.typography?.heading_size || "48px"}
                        onChange={(e) =>
                            onUpdateGroup("typography", "heading_size", e.target.value)
                        }
                        className="h-11 rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                    />
                </label>

                <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
                    Скругление углов
                    <input
                        type="text"
                        value={branding.global_styles?.border_radius || "12px"}
                        onChange={(e) =>
                            onUpdateGroup("global_styles", "border_radius", e.target.value)
                        }
                        className="h-11 rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                    />
                </label>
            </div>

            <div className="mt-7 border-t border-gray-100 pt-6">
                <h3 className="mb-3 text-sm font-semibold text-gray-900">
                    Логотип клиники
                </h3>

                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                    <label className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50">
                        {uploading ? "Загрузка..." : "Загрузить логотип"}
                        <input
                            type="file"
                            accept="image/*"
                            disabled={uploading}
                            className="hidden"
                            onChange={(e) => {
                                onUploadLogo(e.target.files?.[0]);
                                e.target.value = "";
                            }}
                        />
                    </label>

                    {branding.logo && (
                        <img
                            src={branding.logo}
                            alt="Clinic logo"
                            className="h-20 max-w-48 rounded-xl border border-gray-200 bg-gray-50 object-contain p-2"
                        />
                    )}
                </div>
            </div>
        </section>
    );
}

export default BrandingEditor;
