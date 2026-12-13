
import { useEffect, useState } from "react";
import api from "../services/api";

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
        return <div className="p-6">Loading settings...</div>;
    }

    return (
        <div className="p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-800">
                    Clinic Settings
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                    Manage your clinic information.
                </p>
            </div>

            <form
                onSubmit={handleSave}
                className="max-w-2xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
            >
                {[
                    { name: "name", label: "Clinic Name", type: "text" },
                    { name: "phone", label: "Phone", type: "tel" },
                    { name: "email", label: "Email", type: "email" },
                    { name: "address", label: "Address", type: "text" },
                ].map((field) => (
                    <div key={field.name} className="mb-5">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            {field.label}
                        </label>

                        <input
                            type={field.type}
                            name={field.name}
                            value={settings[field.name]}
                            onChange={handleChange}
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-500"
                        />
                    </div>
                ))}

                {error && (
                    <p className="mb-4 text-sm text-red-600">{error}</p>
                )}

                {success && (
                    <p className="mb-4 text-sm text-emerald-600">{success}</p>
                )}

                <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-emerald-600 px-6 py-3 font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                    {saving ? "Saving..." : "Save Changes"}
                </button>
            </form>
        </div>
    );
}

export default AdminSettings;
