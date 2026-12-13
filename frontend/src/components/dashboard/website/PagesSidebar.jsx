
function PagesSidebar({ pages, selectedPageId, onSelect }) {
    return (
        <aside className="w-full shrink-0 border-b border-gray-200 bg-white p-5 md:w-64 md:border-r md:border-b-0">
            <div className="mb-5">
                <h2 className="text-sm font-bold text-gray-900">
                    Страницы сайта
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                    Управление страницами клиники
                </p>
            </div>

            <div className="flex gap-2 overflow-x-auto md:flex-col">
                {pages.map((page) => {
                    const isActive = selectedPageId === page.id;

                    return (
                        <button
                            type="button"
                            key={page.id}
                            onClick={() => onSelect(page.id)}
                            className={`min-w-36 rounded-xl border p-3 text-left transition md:w-full ${
                                isActive
                                    ? "border-emerald-200 bg-emerald-50"
                                    : "border-transparent bg-white hover:border-gray-200 hover:bg-gray-50"
                            }`}
                        >
                            <span
                                className={`block truncate text-sm font-semibold ${
                                    isActive
                                        ? "text-emerald-900"
                                        : "text-gray-800"
                                }`}
                            >
                                {page.title || page.slug}
                            </span>

                            <span
                                className={`mt-1 block text-xs ${
                                    page.is_published
                                        ? "text-emerald-700"
                                        : "text-gray-400"
                                }`}
                            >
                                {page.is_published
                                    ? "Опубликована"
                                    : "Черновик"}
                            </span>
                        </button>
                    );
                })}
            </div>
        </aside>
    );
}

export default PagesSidebar;
