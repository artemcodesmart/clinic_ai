
import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../services/api";

import WebsitePreview from "../components/dashboard/WebsitePreview";
import WebsiteHeader from "../components/dashboard/website/WebsiteHeader";
import PagesSidebar from "../components/dashboard/website/PagesSidebar";
import BrandingEditor from "../components/dashboard/website/BrandingEditor";
import PageEditor from "../components/dashboard/website/PageEditor";


const createSection = (type = "hero") => {
    if (type === "services") {
        return {
            type: "services",
            title: "Our Services",
            subtitle: "Professional dental care",
            description: "",
            variant: "classic",
            services_columns: 3,
            services_card_style: "classic",
            services_image_height: "small",
            services_spacing: "medium",
            services_text_align: "center",
            services: [
                {
                    title: "",
                    description: "",
                    image: "",
                },
            ],
        };
    }

    return {
        type: "hero",
        title: "Your Smile Matters",
        subtitle: "Professional dental care",
        description: "",
        variant: "modern",
        button_text: "Book Appointment",
        image: "",
    };
};


function getImageId(image) {
    if (!image) return "";
    if (typeof image === "string") return image;
    return image.id || "";
}


function prepareSectionsForSave(sections) {
    return sections.map((section) => ({
        ...section,
        image: getImageId(section.image),
        services: Array.isArray(section.services)
            ? section.services.map((service) => ({
                ...service,
                image: getImageId(service.image),
            }))
            : section.services,
    }));
}


function AdminWebsite() {
    const [pages, setPages] = useState([]);
    const [assets, setAssets] = useState([]);
    const [branding, setBranding] = useState({});
    const [selectedPageId, setSelectedPageId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [publishing, setPublishing] = useState(false);
    const [uploading, setUploading] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const selectedPage = useMemo(
        () => pages.find((page) => page.id === selectedPageId) || null,
        [pages, selectedPageId]
    );


    // Загрузка данных сайта
    const loadWebsite = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const [pagesResponse, assetsResponse, brandingResponse] =
                await Promise.all([
                    api.get("/dashboard/pages/"),
                    api.get("/dashboard/assets/"),
                    api.get("/dashboard/branding/"),
                ]);

            const loadedPages =
                pagesResponse.data.results ?? pagesResponse.data;

            const loadedAssets =
                assetsResponse.data.results ?? assetsResponse.data;

            setPages(loadedPages);
            setAssets(loadedAssets);
            setBranding(brandingResponse.data);

            setSelectedPageId((currentId) => {
                if (
                    currentId &&
                    loadedPages.some((page) => page.id === currentId)
                ) {
                    return currentId;
                }

                const homePage = loadedPages.find(
                    (page) => page.slug === "home"
                );

                return homePage?.id ?? loadedPages[0]?.id ?? null;
            });

        } catch (err) {
            console.error("Website loading error:", err);
            setError("Не удалось загрузить настройки сайта.");
        } finally {
            setLoading(false);
        }
    }, []);


    useEffect(() => {
        loadWebsite();
    }, [loadWebsite]);


    // Обновление страницы
    const updatePage = (field, value) => {
        setPages((current) =>
            current.map((page) =>
                page.id === selectedPageId
                    ? { ...page, [field]: value }
                    : page
            )
        );
    };


    const updateSections = (sections) => {
        updatePage("sections", sections);
    };


    // Обновление секции
    const updateSection = (sectionIndex, field, value) => {
        if (!selectedPage) return;

        const updated = [...(selectedPage.sections || [])];

        updated[sectionIndex] = {
            ...updated[sectionIndex],
            [field]: value,
        };

        updateSections(updated);
    };


    // Добавление секции
    const addSection = (type) => {
        if (!selectedPage) return;

        updateSections([
            ...(selectedPage.sections || []),
            createSection(type),
        ]);
    };


    // Удаление секции
    const deleteSection = (sectionIndex) => {
        if (!selectedPage) return;

        const updated = selectedPage.sections.filter(
            (_, index) => index !== sectionIndex
        );

        updateSections(updated);
    };


    // Обновление услуги
    const updateService = (
        sectionIndex,
        serviceIndex,
        field,
        value
    ) => {
        if (!selectedPage) return;

        const updatedSections = [...selectedPage.sections];
        const section = { ...updatedSections[sectionIndex] };
        const services = [...(section.services || [])];

        services[serviceIndex] = {
            ...services[serviceIndex],
            [field]: value,
        };

        section.services = services;
        updatedSections[sectionIndex] = section;

        updateSections(updatedSections);
    };


    // Добавление услуги
    const addService = (sectionIndex) => {
        if (!selectedPage) return;

        const updatedSections = [...selectedPage.sections];
        const section = { ...updatedSections[sectionIndex] };

        section.services = [
            ...(section.services || []),
            {
                title: "",
                description: "",
                image: "",
            },
        ];

        updatedSections[sectionIndex] = section;
        updateSections(updatedSections);
    };


    // Удаление услуги
    const deleteService = (sectionIndex, serviceIndex) => {
        if (!selectedPage) return;

        const updatedSections = [...selectedPage.sections];
        const section = { ...updatedSections[sectionIndex] };

        section.services = section.services.filter(
            (_, index) => index !== serviceIndex
        );

        updatedSections[sectionIndex] = section;
        updateSections(updatedSections);
    };


    // Обновление брендинга
    const updateBranding = (field, value) => {
        setBranding((current) => ({
            ...current,
            [field]: value,
        }));
    };


    const updateBrandingGroup = (group, field, value) => {
        setBranding((current) => ({
            ...current,
            [group]: {
                ...(current[group] || {}),
                [field]: value,
            },
        }));
    };



const saveBranding = async () => {
    const { logo, ...brandingData } = branding;

    const response = await api.patch(
        "/dashboard/branding/",
        brandingData
    );

    return response.data;
};

    // Сохранение страницы
    const savePage = async () => {
        if (!selectedPage) return false;

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            await saveBranding();

            const response = await api.patch(
                `/dashboard/pages/${selectedPage.id}/`,
                {
                    title: selectedPage.title,
                    sections: prepareSectionsForSave(
                        selectedPage.sections || []
                    ),
                }
            );

            setPages((current) =>
                current.map((page) =>
                    page.id === selectedPage.id
                        ? { ...page, ...response.data }
                        : page
                )
            );

            setSuccess("Изменения сохранены.");
            return true;

        } catch (err) {
            console.error("Website save error:", err);

            setError(
                err.response?.data?.detail ||
                "Не удалось сохранить изменения."
            );

            return false;

        } finally {
            setSaving(false);
        }
    };


    // Публикация страницы
    const publishPage = async () => {
        if (!selectedPage) return;

        const confirmed = window.confirm(
            "Опубликовать текущую версию этой страницы?"
        );

        if (!confirmed) return;

        setPublishing(true);
        setError("");
        setSuccess("");

        try {
            await saveBranding();

            await api.patch(
                `/dashboard/pages/${selectedPage.id}/`,
                {
                    title: selectedPage.title,
                    sections: prepareSectionsForSave(
                        selectedPage.sections || []
                    ),
                }
            );

            const response = await api.post(
                `/dashboard/pages/${selectedPage.id}/publish/`
            );

            setPages((current) =>
                current.map((page) =>
                    page.id === selectedPage.id
                        ? { ...page, ...response.data, is_published: true }
                        : page
                )
            );

            setSuccess("Страница опубликована.");

        } catch (err) {
            console.error("Website publishing error:", err);

            setError(
                err.response?.data?.detail ||
                "Не удалось опубликовать страницу."
            );

        } finally {
            setPublishing(false);
        }
    };


    // Загрузка изображения
    const uploadAsset = async (file) => {
        if (!file) return null;

        const formData = new FormData();

        formData.append("file", file);
        formData.append("name", file.name);
        formData.append("alt_text", file.name);

        setUploading(true);
        setError("");

        try {
            const response = await api.post(
                "/dashboard/assets/",
                formData
            );

            const newAsset = response.data;

            setAssets((current) => [...current, newAsset]);

            return newAsset;

        } catch (err) {
            console.error("Asset upload error:", err);
            setError("Не удалось загрузить изображение.");
            return null;

        } finally {
            setUploading(false);
        }
    };


    // Загрузка логотипа
    const uploadLogo = async (file) => {
        if (!file) return;

        const formData = new FormData();
        formData.append("logo", file);

        setUploading(true);
        setError("");

        try {
            const response = await api.patch(
                "/dashboard/branding/",
                formData
            );

            setBranding(response.data);
            setSuccess("Логотип обновлён.");

        } catch (err) {
            console.error("Logo upload error:", err);
            setError("Не удалось загрузить логотип.");

        } finally {
            setUploading(false);
        }
    };


    // Состояние загрузки
    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-[#f6f8f7]">
                <div className="text-center">
                    <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-700" />
                    <p className="text-sm font-medium text-gray-500">
                        Загрузка редактора...
                    </p>
                </div>
            </div>
        );
    }


    // Ошибка первоначальной загрузки
    if (error && pages.length === 0) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-[#f6f8f7] px-4">
                <div className="w-full max-w-md rounded-2xl border border-red-100 bg-white p-7 text-center shadow-sm">
                    <h2 className="text-lg font-bold text-gray-900">
                        Не удалось загрузить редактор
                    </h2>

                    <p className="mt-2 text-sm text-red-600">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={loadWebsite}
                        className="mt-5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
                    >
                        Повторить
                    </button>
                </div>
            </div>
        );
    }


    // Основной интерфейс
    return (
        <div className="min-h-screen bg-[#f6f8f7]">
            <WebsiteHeader
                clinicName={branding.clinic_name}
                saving={saving}
                publishing={publishing}
                onSave={savePage}
                onPublish={publishPage}
            />

            <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">

                {error && (
                    <div className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={() => setError("")}
                            className="font-bold"
                        >
                            ×
                        </button>
                    </div>
                )}

                {success && (
                    <div className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                        <p>{success}</p>

                        <button
                            type="button"
                            onClick={() => setSuccess("")}
                            className="font-bold"
                        >
                            ×
                        </button>
                    </div>
                )}

                <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[240px_minmax(0,1fr)]">

                    <PagesSidebar
                        pages={pages}
                        selectedPageId={selectedPageId}
                        onSelect={setSelectedPageId}
                    />

                    <div className="min-w-0 space-y-6">

                        <BrandingEditor
                            branding={branding}
                            onUpdate={updateBranding}
                            onUpdateGroup={updateBrandingGroup}
                            onUploadLogo={uploadLogo}
                            uploading={uploading}
                        />

                        {selectedPage ? (
                            <PageEditor
                                page={selectedPage}
                                assets={assets}
                                onUpdatePage={updatePage}
                                onUpdateSection={updateSection}
                                onAddSection={addSection}
                                onDeleteSection={deleteSection}
                                onUpdateService={updateService}
                                onAddService={addService}
                                onDeleteService={deleteService}
                                onUploadAsset={uploadAsset}
                                uploading={uploading}
                            />
                        ) : (
                            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
                                <h3 className="font-semibold text-gray-800">
                                    Страницы пока не созданы
                                </h3>

                                <p className="mt-2 text-sm text-gray-500">
                                    Создайте страницу, чтобы начать настройку сайта.
                                </p>
                            </div>
                        )}

                        {selectedPage && (
                            <WebsitePreview
                                page={selectedPage}
                                branding={branding}
                                assets={assets}
                            />
                        )}

                    </div>
                </div>
            </main>
        </div>
    );
}

export default AdminWebsite;
