
import { useState } from "react";

function getFileUrl(file) {
    if (!file) return "";

    if (typeof file === "object") {
        return file.url || "";
    }

    return file;
}


function getPreviewImageUrl(image, assets) {
    if (!image) return "";

    if (typeof image === "object") {
        return image.url || "";
    }

    const asset = assets.find(
        (item) => String(item.id) === String(image)
    );

    return getFileUrl(asset?.file);
}


function WebsitePreview({
    page,
    assets = [],
    branding = null,
}) {
    const [device, setDevice] = useState("desktop");

    if (!page) {
        return (
            <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
                Select a page to preview
            </div>
        );
    }

    const sections = page.sections || [];

    const colors = branding?.colors || {};
    const typography = branding?.typography || {};
    const globalStyles = branding?.global_styles || {};

    const previewStyle = {
        "--preview-primary": colors.primary || "#2563eb",
        "--preview-secondary": colors.secondary || "#111827",
        "--preview-background": colors.background || "#ffffff",
        "--preview-font-family": typography.font_family || "Inter",
        "--preview-heading-size": typography.heading_size || "32px",
        "--preview-border-radius": globalStyles.border_radius || "12px",
    };

    const logoUrl = getFileUrl(branding?.logo);

    const deviceWidths = {
        desktop: "w-full",
        tablet: "w-[768px] max-w-full",
        mobile: "w-[375px] max-w-full",
    };

    return (
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

            {/* Preview toolbar */}
            <div className="flex flex-col gap-4 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h3 className="font-semibold text-gray-900">
                        Live Preview
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                        See how your website looks
                    </p>
                </div>

                <div className="flex w-fit rounded-xl bg-gray-100 p-1">
                    {["desktop", "tablet", "mobile"].map((item) => (
                        <button
                            key={item}
                            type="button"
                            onClick={() => setDevice(item)}
                            className={`rounded-lg px-3 py-2 text-xs font-semibold capitalize transition ${
                                device === item
                                    ? "bg-white text-emerald-800 shadow-sm"
                                    : "text-gray-500 hover:text-gray-800"
                            }`}
                        >
                            {item}
                        </button>
                    ))}
                </div>
            </div>

            {/* Preview canvas */}
            <div className="overflow-x-auto bg-[#eef1ef] p-3 sm:p-6">
                <div
                    className={`mx-auto overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg transition-all duration-300 ${deviceWidths[device]}`}
                >

                    {/* Browser bar */}
                    <div className="flex h-10 items-center gap-4 border-b border-gray-200 bg-gray-50 px-4">
                        <div className="flex gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                            <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                            <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
                        </div>

                        <div className="flex-1 rounded-md bg-white px-3 py-1 text-center text-[10px] text-gray-400">
                            clinic-website.com
                        </div>
                    </div>

                    {/* Website content */}
                    <div
                        className="min-h-[500px] overflow-hidden bg-[var(--preview-background)] text-[var(--preview-secondary)]"
                        style={{
                            ...previewStyle,
                            fontFamily: "var(--preview-font-family)",
                        }}
                    >

                        {/* Navbar */}
                        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4 sm:px-8">
                            <div className="flex items-center gap-2 font-bold text-gray-900">
                                {logoUrl ? (
                                    <img
                                        src={logoUrl}
                                        alt="Clinic logo"
                                        className="h-9 max-w-[130px] object-contain"
                                    />
                                ) : (
                                    <span>Your Clinic</span>
                                )}
                            </div>

                            {device !== "mobile" && (
                                <nav className="flex flex-wrap items-center gap-4 text-xs font-medium text-gray-500">
                                    <span>Home</span>
                                    <span>Services</span>
                                    <span>Our Doctors</span>
                                    <span>Contact</span>
                                </nav>
                            )}

                            <button
                                type="button"
                                className="rounded-lg bg-[var(--preview-primary)] px-3 py-2 text-xs font-semibold text-white"
                            >
                                Book Appointment
                            </button>
                        </header>

                        {/* Sections */}
                        {sections.map((section, index) => (
                            <PreviewSection
                                key={section.id || index}
                                section={section}
                                assets={assets}
                                device={device}
                            />
                        ))}

                        {sections.length === 0 && (
                            <div className="px-6 py-24 text-center text-sm text-gray-400">
                                Your website sections will appear here.
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
}


function PreviewSection({ section, assets, device }) {
    const imageUrl = getPreviewImageUrl(section.image, assets);

    // HERO
    if (section.type === "hero") {
        return (
            <section
                className={`grid items-center gap-8 px-6 py-12 sm:px-10 sm:py-16 ${
                    imageUrl && device !== "mobile"
                        ? "md:grid-cols-2"
                        : "grid-cols-1"
                }`}
            >
                <div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--preview-primary)]">
                        Professional Dental Care
                    </span>

                    <h1 className="mt-4 text-3xl font-bold leading-tight text-[var(--preview-secondary)] sm:text-4xl">
                        {section.title || "Your Smile Matters"}
                    </h1>

                    {section.subtitle && (
                        <h2 className="mt-3 text-lg font-medium text-gray-500">
                            {section.subtitle}
                        </h2>
                    )}

                    {section.description && (
                        <p className="mt-4 max-w-lg text-sm leading-7 text-gray-500">
                            {section.description}
                        </p>
                    )}

                    {section.button_text && (
                        <button
                            type="button"
                            className="mt-6 rounded-xl bg-[var(--preview-primary)] px-5 py-3 text-sm font-semibold text-white"
                        >
                            {section.button_text}
                        </button>
                    )}
                </div>

                {imageUrl && (
                    <div className="overflow-hidden rounded-2xl">
                        <img
                            src={imageUrl}
                            alt={
                                typeof section.image === "object"
                                    ? section.image?.alt_text || ""
                                    : "Clinic section"
                            }
                            className="h-64 w-full object-cover sm:h-80"
                        />
                    </div>
                )}
            </section>
        );
    }


    // ABOUT / TEXT
    if (section.type === "text" || section.type === "about") {
        return (
            <section className="px-6 py-12 text-center sm:px-10">
                <h2 className="text-2xl font-bold text-[var(--preview-secondary)]">
                    {section.title || "About Our Clinic"}
                </h2>

                {section.description && (
                    <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-500">
                        {section.description}
                    </p>
                )}
            </section>
        );
    }


    // SERVICES
    if (section.type === "services") {
        const services = section.services || [];

        const columns = Math.min(
            Math.max(Number(section.services_columns) || 3, 1),
            4
        );

        const columnClass = {
            1: "grid-cols-1",
            2: "grid-cols-1 sm:grid-cols-2",
            3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
            4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
        }[columns];

        const spacing = {
            small: "gap-3",
            medium: "gap-5",
            large: "gap-8",
        }[section.services_spacing] || "gap-5";

        const imageHeight = {
            small: "h-28",
            medium: "h-40",
            large: "h-56",
        }[section.services_image_height] || "h-40";

        const alignment = {
            left: "text-left",
            center: "text-center",
            right: "text-right",
        }[section.services_text_align] || "text-center";

        return (
            <section className="px-6 py-12 sm:px-10">
                <div className="mb-8 text-center">
                    <h2 className="text-2xl font-bold text-[var(--preview-secondary)]">
                        {section.title || "Our Services"}
                    </h2>

                    {section.subtitle && (
                        <p className="mt-2 text-sm text-gray-500">
                            {section.subtitle}
                        </p>
                    )}

                    {section.description && (
                        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-gray-500">
                            {section.description}
                        </p>
                    )}
                </div>

                {services.length > 0 ? (
                    <div className={`grid ${columnClass} ${spacing}`}>
                        {services.map((service, index) => {
                            const serviceImage = getPreviewImageUrl(
                                service.image,
                                assets
                            );

                            return (
                                <article
                                    key={index}
                                    className="overflow-hidden rounded-[var(--preview-border-radius)] border border-gray-100 bg-white shadow-sm"
                                >
                                    {serviceImage && (
                                        <div className={imageHeight}>
                                            <img
                                                src={serviceImage}
                                                alt={service.title || "Dental service"}
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                    )}

                                    <div className={`p-5 ${alignment}`}>
                                        <h3 className="font-semibold text-gray-900">
                                            {service.title || "Service name"}
                                        </h3>

                                        <p className="mt-2 text-xs leading-6 text-gray-500">
                                            {service.description || "Service description"}
                                        </p>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                ) : (
                    <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-sm text-gray-400">
                        Add services in the editor to see them here.
                    </div>
                )}
            </section>
        );
    }


    // OTHER SECTIONS
    return (
        <section className="px-6 py-12 text-center">
            <h2 className="text-2xl font-bold text-[var(--preview-secondary)]">
                {section.title || "New Section"}
            </h2>

            {section.description && (
                <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-500">
                    {section.description}
                </p>
            )}
        </section>
    );
}

export default WebsitePreview;
