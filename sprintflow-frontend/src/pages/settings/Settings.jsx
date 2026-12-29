import { useEffect, useState } from "react";
import {
  Building2,
  Save,
  RefreshCw,
  ShieldCheck,
  CalendarDays,
  Hash,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { organizationSettingsService } from "../../services/organizationSettingsService";
import { useAuth } from "../../context/AuthContext";

export default function Settings() {
  const { selectedOrganization } = useAuth();

  const [settings, setSettings] = useState(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isAdmin = selectedOrganization?.role === "ORG_ADMIN";

  const loadSettings = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await organizationSettingsService.getSettings();

      setSettings(data);
      setForm({
        name: data.name || "",
        description: data.description || "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load organization settings."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Organization name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const updated = await organizationSettingsService.updateSettings({
        name: form.name.trim(),
        description: form.description.trim(),
      });

      setSettings(updated);

      setForm({
        name: updated.name || "",
        description: updated.description || "",
      });

      setSuccess("Organization settings updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update organization settings."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <RefreshCw className="h-6 w-6 animate-spin text-indigo-600" />
        <span className="ml-3 text-sm text-slate-500">
          Loading settings...
        </span>
      </div>
    );
  }

  if (!settings && error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
        <div className="flex items-center gap-2 font-semibold">
          <AlertCircle size={18} />
          Unable to load settings
        </div>
        <p className="mt-2 text-sm">{error}</p>

        <button
          onClick={loadSettings}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your organization profile and preferences.
        </p>
      </div>

      {/* Organization Profile */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex items-center gap-3 border-b border-slate-200 px-6 py-5">
          <div className="rounded-xl bg-indigo-50 p-3">
            <Building2 className="h-6 w-6 text-indigo-600" />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Organization Profile
            </h2>
            <p className="text-sm text-slate-500">
              Update your organization's basic information.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-6">

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
              <CheckCircle2 size={18} />
              {success}
            </div>
          )}

          {/* Organization Name */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Organization Name *
            </label>

            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              maxLength={150}
              disabled={!isAdmin || saving}
              required
              placeholder="Enter organization name"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50"
            />

            <p className="mt-1 text-xs text-slate-400">
              Maximum 150 characters.
            </p>
          </div>

          {/* Organization Description */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Description
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              maxLength={500}
              rows={4}
              disabled={!isAdmin || saving}
              placeholder="Describe your organization..."
              className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50"
            />

            <p className="mt-1 text-xs text-slate-400">
              Maximum 500 characters.
            </p>
          </div>

          {/* Read-only Information */}
          <div className="grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">

            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-500">
                <Hash size={15} />
                Organization Slug
              </div>

              <p className="break-all text-sm font-semibold text-slate-800">
                {settings.slug}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Organization identifier
              </p>
            </div>

            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-500">
                <CalendarDays size={15} />
                Created On
              </div>

              <p className="text-sm font-semibold text-slate-800">
                {settings.createdAt
                  ? new Date(settings.createdAt).toLocaleDateString()
                  : "—"}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Organization creation date
              </p>
            </div>

          </div>

          {/* Permissions */}
          {!isAdmin && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              <ShieldCheck size={18} className="mt-0.5 shrink-0" />
              Only organization admins can edit organization settings.
            </div>
          )}

          {/* Actions */}
          {isAdmin && (
            <div className="flex justify-end border-t border-slate-100 pt-5">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <RefreshCw size={17} className="animate-spin" />
                ) : (
                  <Save size={17} />
                )}

                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}

        </form>
      </div>

      {/* Security Information */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-green-50 p-3">
            <ShieldCheck className="h-6 w-6 text-green-600" />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Organization Security
            </h2>
            <p className="text-sm text-slate-500">
              Your organization settings are protected by role-based access.
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-3 text-sm text-slate-600">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span>Organization data isolation</span>
            <span className="font-medium text-green-600">Enabled</span>
          </div>

          <div className="flex items-center justify-between">
            <span>Settings modification</span>
            <span className="font-medium text-slate-800">
              Organization Admin only
            </span>
          </div>
        </div>
      </div>

    </div>
  );
}