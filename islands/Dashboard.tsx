import { useState } from "preact/hooks";
import type { ApiKeyMetadata } from "../utils/db.ts";

interface DashboardProps {
  initialKeys: ApiKeyMetadata[];
}

interface FormState {
  serviceName: string;
  owner: string;
  expirationDate: string;
  lastRotatedDate: string;
}

const EMPTY_FORM: FormState = {
  serviceName: "",
  owner: "",
  expirationDate: "",
  lastRotatedDate: "",
};

export default function Dashboard({ initialKeys }: DashboardProps) {
  const [keys, setKeys] = useState<ApiKeyMetadata[]>(initialKeys);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<FormState>(EMPTY_FORM);

  const resetForm = () => {
    setFormData(EMPTY_FORM);
    setEditingId(null);
  };

  const handleEdit = (key: ApiKeyMetadata) => {
    setFormData({
      serviceName: key.serviceName,
      owner: key.owner,
      expirationDate: key.expirationDate.split("T")[0],
      lastRotatedDate: key.lastRotatedDate.split("T")[0],
    });
    setEditingId(key.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setLoading(true);
    try {
      const url = editingId ? `/api/keys/${editingId}` : "/api/keys";
      const method = editingId ? "PUT" : "POST";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!response.ok) throw new Error("Failed to save");
      const result = await response.json() as ApiKeyMetadata;
      setKeys((prev) =>
        editingId
          ? prev.map((k) => (k.id === editingId ? result : k))
          : [...prev, result]
      );
      resetForm();
      setShowForm(false);
    } catch (error) {
      alert("Error saving key: " + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this key?")) return;
    setLoading(true);
    try {
      const response = await fetch(`/api/keys/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Failed to delete");
      setKeys((prev) => prev.filter((k) => k.id !== id));
    } catch (error) {
      alert("Error deleting key: " + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const daysUntil = (date: string) =>
    Math.ceil((new Date(date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  const statusFor = (days: number) => {
    if (days < 0) {
      return {
        label: "EXPIRED",
        chip:
          "bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300",
      };
    }
    if (days <= 7) {
      return {
        label: `${days}d`,
        chip:
          "bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300",
      };
    }
    if (days <= 30) {
      return {
        label: `${days}d`,
        chip:
          "bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300",
      };
    }
    return {
      label: `${days}d`,
      chip:
        "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300",
    };
  };

  const sortedKeys = [...keys].sort(
    (a, b) =>
      new Date(a.expirationDate).getTime() -
      new Date(b.expirationDate).getTime(),
  );

  const inputClass =
    "w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent";
  const labelClass =
    "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1";

  return (
    <div class="space-y-6">
      {!showForm
        ? (
          <button
            type="button"
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
            onClick={() => setShowForm(true)}
            disabled={loading}
          >
            + Add New Key
          </button>
        )
        : (
          <div class="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700">
            <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              {editingId ? "Edit Key" : "Add New Key"}
            </h2>
            <form onSubmit={handleSubmit} class="space-y-4">
              <div>
                <label class={labelClass}>Service Name</label>
                <input
                  type="text"
                  required
                  value={formData.serviceName}
                  onInput={(e) =>
                    setFormData({
                      ...formData,
                      serviceName: (e.target as HTMLInputElement).value,
                    })}
                  placeholder="e.g., AWS, SendGrid, Stripe"
                  class={inputClass}
                />
              </div>

              <div>
                <label class={labelClass}>Owner</label>
                <input
                  type="text"
                  required
                  value={formData.owner}
                  onInput={(e) =>
                    setFormData({
                      ...formData,
                      owner: (e.target as HTMLInputElement).value,
                    })}
                  placeholder="e.g., Your Name, Team Name"
                  class={inputClass}
                />
              </div>

              <div>
                <label class={labelClass}>Expiration Date</label>
                <input
                  type="date"
                  required
                  value={formData.expirationDate}
                  onInput={(e) =>
                    setFormData({
                      ...formData,
                      expirationDate: (e.target as HTMLInputElement).value,
                    })}
                  class={inputClass}
                />
              </div>

              <div>
                <label class={labelClass}>Last Rotated Date</label>
                <input
                  type="date"
                  required
                  value={formData.lastRotatedDate}
                  onInput={(e) =>
                    setFormData({
                      ...formData,
                      lastRotatedDate: (e.target as HTMLInputElement).value,
                    })}
                  class={inputClass}
                />
              </div>

              <div class="flex gap-3">
                <button
                  type="submit"
                  class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50"
                  disabled={loading}
                >
                  {loading ? "Saving..." : "Save"}
                </button>
                <button
                  type="button"
                  class="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-900 dark:text-white rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition font-medium disabled:opacity-50"
                  onClick={() => {
                    resetForm();
                    setShowForm(false);
                  }}
                  disabled={loading}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

      {sortedKeys.length === 0
        ? (
          <div class="text-center py-12 text-gray-500 dark:text-gray-400">
            <p>No API keys yet. Add one to get started.</p>
          </div>
        )
        : (
          <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {sortedKeys.map((key) => {
              const days = daysUntil(key.expirationDate);
              const status = statusFor(days);
              return (
                <div
                  key={key.id}
                  class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow border border-gray-200 dark:border-gray-700 hover:shadow-lg transition"
                >
                  <div class="flex justify-between items-start mb-3">
                    <div class="font-semibold text-gray-900 dark:text-white">
                      {key.serviceName}
                    </div>
                    <span
                      class={`text-xs font-bold px-2 py-1 rounded ${status.chip}`}
                    >
                      {status.label}
                    </span>
                  </div>

                  <div class="space-y-1 text-sm text-gray-600 dark:text-gray-400 mb-4">
                    <div>
                      Owner:{" "}
                      <strong class="text-gray-800 dark:text-gray-200">
                        {key.owner}
                      </strong>
                    </div>
                    <div>
                      Expires: {new Date(key.expirationDate).toDateString()}
                    </div>
                    <div>
                      Last rotated:{" "}
                      {new Date(key.lastRotatedDate).toDateString()}
                    </div>
                  </div>

                  <div class="flex gap-2">
                    <button
                      type="button"
                      class="flex-1 px-3 py-1 text-sm bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded hover:bg-gray-300 dark:hover:bg-gray-600 transition disabled:opacity-50"
                      onClick={() => handleEdit(key)}
                      disabled={loading}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      class="flex-1 px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700 transition disabled:opacity-50"
                      onClick={() => handleDelete(key.id)}
                      disabled={loading}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
    </div>
  );
}
