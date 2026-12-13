
import { useEffect, useState } from "react";
import api from "../services/api";

function AdminPatients() {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchPatients = async () => {
            try {
                const response = await api.get("/leads/");
                const data = response.data;

                setPatients(
                    Array.isArray(data)
                        ? data
                        : data.results ?? []
                );
            } catch (err) {
                console.error("Error loading patients:", err);
                setError("Could not load patients.");
            } finally {
                setLoading(false);
            }
        };

        fetchPatients();
    }, []);

    return (
        <div className="p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-800">
                    Patients
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                    Manage your clinic patients.
                </p>
            </div>

            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                {loading ? (
                    <p className="p-6 text-gray-500">
                        Loading patients...
                    </p>
                ) : error ? (
                    <p className="p-6 text-red-500">{error}</p>
                ) : patients.length === 0 ? (
                    <p className="p-6 text-gray-500">
                        No patients found.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-sm text-gray-500">
                                <tr>
                                    <th className="px-6 py-4">Name</th>
                                    <th className="px-6 py-4">Phone</th>
                                    <th className="px-6 py-4">Registration date</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {patients.map((patient) => (
                                    <tr key={patient.id}>
                                        <td className="px-6 py-4 font-medium text-gray-800">
                                            {patient.name}
                                        </td>

                                        <td className="px-6 py-4 text-gray-600">
                                            {patient.phone}
                                        </td>

                                        <td className="px-6 py-4 text-gray-600">
                                            {patient.created_at
                                                ? new Date(patient.created_at).toLocaleDateString()
                                                : "—"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default AdminPatients;
