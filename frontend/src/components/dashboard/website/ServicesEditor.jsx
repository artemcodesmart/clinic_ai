
function ServicesEditor({
    section,
    index,
    assets,
    onUpdate,
    onUpdateService,
    onAddService,
    onDeleteService,
    onUploadAsset,
    uploading,
}) {
    const services = section.services || [];

    const inputClass =
        "mt-2 h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

    const labelClass = "block text-sm font-medium text-gray-700";

    return (
        <div className="space-y-7">
            <div>
                <h4 className="mb-4 text-sm font-bold text-gray-900">
                    Настройки секции
                </h4>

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
                        Описание секции
                        <textarea
                            value={section.description || ""}
                            onChange={(e) => onUpdate("description", e.target.value)}
                            rows={3}
                            className="mt-2 w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                        />
                    </label>

                    <label className={labelClass}>
                        Количество колонок
                        <select
                            value={section.services_columns || 3}
                            onChange={(e) =>
                                onUpdate("services_columns", Number(e.target.value))
                            }
                            className={inputClass}
                        >
                            <option value={2}>2</option>
                            <option value={3}>3</option>
                            <option value={4}>4</option>
                        </select>
                    </label>

                    <label className={labelClass}>
                        Стиль карточек
                        <select
                            value={section.services_card_style || "classic"}
                            onChange={(e) =>
                                onUpdate("services_card_style", e.target.value)
                            }
                            className={inputClass}
                        >
                            <option value="classic">Classic</option>
                            <option value="modern">Modern</option>
                            <option value="minimal">Minimal</option>
                        </select>
                    </label>

                    <label className={labelClass}>
                        Высота изображений
                        <select
                            value={section.services_image_height || "small"}
                            onChange={(e) =>
                                onUpdate("services_image_height", e.target.value)
                            }
                            className={inputClass}
                        >
                            <option value="small">Small</option>
                            <option value="medium">Medium</option>
                            <option value="large">Large</option>
                        </select>
                    </label>

                    <label className={labelClass}>
                        Расстояние между карточками
                        <select
                            value={section.services_spacing || "medium"}
                            onChange={(e) =>
                                onUpdate("services_spacing", e.target.value)
                            }
                            className={inputClass}
                        >
                            <option value="small">Small</option>
                            <option value="medium">Medium</option>
                            <option value="large">Large</option>
                        </select>
                    </label>

                    <label className={labelClass}>
                        Выравнивание текста
                        <select
                            value={section.services_text_align || "center"}
                            onChange={(e) =>
                                onUpdate("services_text_align", e.target.value)
                            }
                            className={inputClass}
                        >
                            <option value="left">Left</option>
                            <option value="center">Center</option>
                            <option value="right">Right</option>
                        </select>
                    </label>
                </div>
            </div>

            <div className="border-t border-gray-100 pt-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h4 className="text-sm font-bold text-gray-900">
                            Услуги
                        </h4>
                        <p className="mt-1 text-xs text-gray-500">
                            Редактируйте карточки услуг клиники.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => onAddService(index)}
                        className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
                    >
                        + Добавить услугу
                    </button>
                </div>

                {services.length === 0 && (
                    <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center text-sm text-gray-500">
                        Пока нет добавленных услуг.
                    </div>
                )}

                <div className="space-y-4">
                    {services.map((service, serviceIndex) => {
                        const imageId =
                            typeof service.image === "object"
                                ? service.image?.id || ""
                                : service.image || "";

                        return (
                            <div
                                key={serviceIndex}
                                className="rounded-xl border border-gray-200 bg-gray-50/60 p-4 sm:p-5"
                            >
                                <div className="mb-4 flex items-center justify-between">
                                    <h5 className="text-sm font-bold text-gray-800">
                                        Услуга {serviceIndex + 1}
                                    </h5>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            onDeleteService(index, serviceIndex)
                                        }
                                        className="rounded-lg px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                                    >
                                        Удалить
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <label className={labelClass}>
                                        Название
                                        <input
                                            value={service.title || ""}
                                            onChange={(e) =>
                                                onUpdateService(
                                                    index,
                                                    serviceIndex,
                                                    "title",
                                                    e.target.value
                                                )
                                            }
                                            className={inputClass}
                                        />
                                    </label>

                                    <label className={`${labelClass} md:col-span-2`}>
                                        Описание
                                        <textarea
                                            value={service.description || ""}
                                            onChange={(e) =>
                                                onUpdateService(
                                                    index,
                                                    serviceIndex,
                                                    "description",
                                                    e.target.value
                                                )
                                            }
                                            rows={3}
                                            className="mt-2 w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                                        />
                                    </label>

                                    <label className={`${labelClass} md:col-span-2`}>
                                        Изображение
                                        <select
                                            value={imageId}
                                            onChange={(e) =>
                                                onUpdateService(
                                                    index,
                                                    serviceIndex,
                                                    "image",
                                                    e.target.value
                                                )
                                            }
                                            className={inputClass}
                                        >
                                            <option value="">Без изображения</option>
                                            {assets.map((asset) => (
                                                <option key={asset.id} value={asset.id}>
                                                    {asset.name}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    <label className="flex cursor-pointer flex-col gap-2 rounded-xl border border-dashed border-gray-300 bg-white p-4 text-sm font-medium text-gray-700 transition hover:border-emerald-400 md:col-span-2">
                                        Загрузить изображение
                                        <input
                                            type="file"
                                            accept="image/*"
                                            disabled={uploading}
                                            className="block w-full text-xs text-gray-500 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-100 file:px-4 file:py-2 file:font-semibold file:text-emerald-800"
                                            onChange={async (e) => {
                                                const asset = await onUploadAsset(
                                                    e.target.files?.[0]
                                                );

                                                if (asset) {
                                                    onUpdateService(
                                                        index,
                                                        serviceIndex,
                                                        "image",
                                                        asset.id
                                                    );
                                                }

                                                e.target.value = "";
                                            }}
                                        />
                                    </label>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

export default ServicesEditor;
