import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  FolderKanban,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  AlertCircle,
  Layers3,
} from "lucide-react";
import { workspaceService } from "../../services/workspaceService";
import { useAuth } from "../../context/AuthContext";

const EMPTY_FORM = { name: "", description: "" };

const formatDate = (date) => {
  if (!date) return "—";
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? "—"
    : parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

export default function Workspaces() {
  const { selectedOrganization } = useAuth();
  const isAdmin = selectedOrganization?.role === "ORG_ADMIN";

  const [workspaces, setWorkspaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingWorkspace, setEditingWorkspace] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadWorkspaces = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await workspaceService.getAll();
      setWorkspaces(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load workspaces. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspaces();
  }, [selectedOrganization?.organizationId]);

  const openCreateModal = () => {
    setEditingWorkspace(null);
    setForm(EMPTY_FORM);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (workspace) => {
    setEditingWorkspace(workspace);
    setForm({
      name: workspace.name || "",
      description: workspace.description || "",
    });
    setError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingWorkspace(null);
    setForm(EMPTY_FORM);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const name = form.name.trim();
    const description = form.description.trim();

    if (!name) {
      setError("Workspace name is required.");
      return;
    }

    if (name.length > 150) {
      setError("Workspace name cannot exceed 150 characters.");
      return;
    }

    if (description.length > 500) {
      setError("Description cannot exceed 500 characters.");
      return;
    }

    setSaving(true);

    try {
      const payload = { name, description };

      if (editingWorkspace) {
        await workspaceService.update(editingWorkspace.id, payload);
        setSuccess("Workspace updated successfully.");
      } else {
        await workspaceService.create(payload);
        setSuccess("Workspace created successfully.");
      }

      closeModal();
      await loadWorkspaces();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to save workspace. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (workspace) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${workspace.name}"?`,
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await workspaceService.delete(workspace.id);
      setWorkspaces((current) =>
        current.filter((item) => item.id !== workspace.id),
      );
      setSuccess("Workspace deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete workspace. Please try again.",
      );
    }
  };

  const filteredWorkspaces = workspaces.filter((workspace) => {
    const term = search.toLowerCase();
    return (
      workspace.name?.toLowerCase().includes(term) ||
      workspace.description?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            Workspace management
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Workspaces
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Organize your teams and projects in dedicated workspaces.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={loadWorkspaces}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <RefreshCw size={16} /> Refresh
          </button>

          {isAdmin && (
            <button
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              <Plus size={17} /> Create Workspace
            </button>
          )}
        </div>
      </div>

      {/* Notifications */}
      {error && !modalOpen && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} /> {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <Layers3 size={23} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Total Workspaces</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {workspaces.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
            <FolderKanban size={23} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Organization</p>
            <p className="mt-1 truncate text-lg font-bold text-slate-900">
              {selectedOrganization?.organizationName || "Organization"}
            </p>
          </div>
        </div>
      </div>

      {/* Workspace list */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">All Workspaces</h2>
            <p className="mt-1 text-xs text-slate-500">
              Manage your organization's workspaces
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search workspaces..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-60 items-center justify-center text-sm text-slate-500">
            <RefreshCw size={18} className="mr-2 animate-spin" />
            Loading workspaces...
          </div>
        ) : filteredWorkspaces.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
            <div className="rounded-2xl bg-slate-100 p-4 text-slate-500">
              <FolderKanban size={30} />
            </div>
            <h3 className="mt-4 font-semibold text-slate-800">
              {search ? "No matching workspaces" : "No workspaces yet"}
            </h3>
            <p className="mt-2 max-w-sm text-sm text-slate-500">
              {search
                ? "Try searching with another workspace name."
                : "Create your first workspace to start organizing your projects."}
            </p>
            {isAdmin && !search && (
              <button
                onClick={openCreateModal}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Plus size={16} /> Create Workspace
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredWorkspaces.map((workspace) => (
              <div
                key={workspace.id}
                className="group rounded-2xl border border-slate-200 p-5 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                    <FolderKanban size={22} />
                  </div>

                  {isAdmin && (
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEditModal(workspace)}
                        title="Edit workspace"
                        className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(workspace)}
                        title="Delete workspace"
                        className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </div>

                <h3 className="mt-4 truncate text-base font-bold text-slate-900">
                  {workspace.name}
                </h3>

                <p className="mt-2 min-h-10 text-sm leading-5 text-slate-500">
                  {workspace.description || "No description provided."}
                </p>

                <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <CalendarDays size={15} />
                  Created {formatDate(workspace.createdAt)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create / Edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingWorkspace ? "Edit Workspace" : "Create Workspace"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Enter your workspace information below.
                </p>
              </div>
              <button
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Workspace Name <span className="text-red-500">*</span>
                </label>
                <input
                  autoFocus
                  maxLength={150}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Product Development"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
                <p className="mt-1 text-right text-xs text-slate-400">
                  {form.name.length}/150
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  rows={4}
                  maxLength={500}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Describe the purpose of this workspace..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
                <p className="mt-1 text-right text-xs text-slate-400">
                  {form.description.length}/500
                </p>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingWorkspace
                      ? "Update Workspace"
                      : "Create Workspace"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
