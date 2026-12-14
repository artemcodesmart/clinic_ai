
import { useEffect, useState } from "react";
import api from "../services/api";

const fields = [
    {
        name: "name",
        label: "Clinic name",
        type: "text",
        placeholder: "Enter clinic name",
    },
    {
        name: "phone",
        label: "Phone number",
        type: "tel",
        placeholder: "Enter phone number",
    },
    {
        name: "email",
        label: "Email address",
        type: "email",
        placeholder: "Enter email address",
    },
    {
        name: "address",
        label: "Clinic address",
        type: "text",
        placeholder: "Enter clinic address",
    },
];

const inputClass =
    "w-full rounded-xl border border-[#DDE6E7] bg-white px-4 py-3 text-sm text-[#183B40] outline-none transition placeholder:text-[#A0ADAF] focus:border-[#91AEBB] focus:ring-2 focus:ring-[#91AEBB]/20";

function AdminSettings() {
    const [settings, setSettings] = useState({
        name: "",
        phone: "",
        email: "",
        address: "",
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const response = await api.get("/dashboard/settings/");

                setSettings({
                    name: response.data.name || "",
                    phone: response.data.phone || "",
                    email: response.data.email || "",
                    address: response.data.address || "",
                });
            } catch (err) {
                console.error(err);
                setError("Could not load clinic settings.");
            } finally {
                setLoading(false);
            }
        };

        fetchSettings();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setSettings((prev) => ({
            ...prev,
            [name]: value,
        }));

        setSuccess("");
    };

    const handleSave = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await api.patch("/dashboard/settings/", settings);

            setSuccess("Clinic settings saved successfully.");
        } catch (err) {
            console.error(err);
            setError("Could not save clinic settings.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-full bg-[#F5F8F8] p-4 sm:p-6 lg:p-8">
                <div className="mb-8">
                    <div className="h-3 w-32 animate-pulse rounded bg-[#DDE6E7]" />
                    <div className="mt-4 h-8 w-56 animate-pulse rounded bg-[#DDE6E7]" />
                    <div className="mt-3 h-4 w-72 animate-pulse rounded bg-[#E8EEEE]" />
                </div>

                <div className="max-w-3xl animate-pulse rounded-2xl border border-[#DDE6E7] bg-white p-6 sm:p-8">
                    <div className="mb-8 h-5 w-40 rounded bg-[#E8EEEE]" />
                    <div className="space-y-6">
                        {fields.map((field) => (
                            <div key={field.name}>
                                <div className="mb-3 h-3 w-28 rounded bg-[#E8EEEE]" />
                                <div className="h-12 rounded-xl bg-[#F3F6F6]" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-full bg-[#F5F8F8] p-4 sm:p-6 lg:p-8">

            {/* Header */}
            <div className="mb-8">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#91AEBB]">
                    Clinic management
                </p>

                <h1 className="text-2xl font-semibold tracking-tight text-[#183B40] sm:text-3xl">
                    Clinic settings
                </h1>

                <p className="mt-2 text-sm text-[#829395]">
                    Manage your clinic information and contact details.
                </p>
            </div>

            {/* Settings form */}
            <form
                onSubmit={handleSave}
                className="max-w-3xl overflow-hidden rounded-2xl border border-[#DDE6E7] bg-white shadow-[0_4px_24px_rgba(24,59,64,0.03)]"
            >
                {/* Card header */}
                <div className="flex items-center gap-4 border-b border-[#EDF1F1] px-5 py-5 sm:px-8">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F0F5F5] text-[#183B40]">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            className="h-5 w-5"
                        >
                            <path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4" />
                            <path d="M9 9v.01M9 12v.01M9 15v.01M9 18v.01M15 13v.01M15 16v.01M15 19v.01" />
                        </svg>
                    </div>

                    <div>
                        <h2 className="font-semibold text-[#183B40]">
                            General information
                        </h2>

                        <p className="mt-1 text-xs text-[#829395]">
                            Basic details about your clinic
                        </p>
                    </div>
                </div>

                {/* Fields */}
                <div className="space-y-6 p-5 sm:p-8">
                    {fields.map((field) => (
                        <div key={field.name}>
                            <label
                                htmlFor={field.name}
                                className="mb-2 block text-sm font-medium text-[#183B40]"
                            >
                                {field.label}
                            </label>

                            <input
                                id={field.name}
                                type={field.type}
                                name={field.name}
                                value={settings[field.name]}
                                onChange={handleChange}
                                placeholder={field.placeholder}
                                className={inputClass}
                            />
                        </div>
                    ))}

                    {/* Messages */}
                    {error && (
                        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="flex items-center gap-2 rounded-xl border border-[#DCEBE2] bg-[#EDF5F1] px-4 py-3 text-sm text-[#477B65]">
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                className="h-4 w-4 shrink-0"
                            >
                                <path d="m5 12 4 4L19 6" />
                            </svg>

                            {success}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex flex-col-reverse gap-3 border-t border-[#EDF1F1] bg-[#FAFCFC] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                    <p className="text-xs text-[#829395]">
                        Make sure your contact information is up to date.
                    </p>

                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center justify-center rounded-xl bg-[#183B40] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#254F55] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {saving ? "Saving..." : "Save changes"}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default AdminSettings;
