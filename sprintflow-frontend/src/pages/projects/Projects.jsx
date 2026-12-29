import { useEffect, useMemo, useState } from "react";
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
  Filter,
  ArrowRight,
} from "lucide-react";
import { projectService } from "../../services/projectService";
import { workspaceService } from "../../services/workspaceService";
import { useAuth } from "../../context/AuthContext";

const EMPTY_FORM = {
  workspaceId: "",
  name: "",
  projectKey: "",
  description: "",
  startDate: "",
  dueDate: "",
  status: "PLANNING",
};

const STATUSES = ["PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED", "CANCELLED"];

const STATUS_STYLES = {
  PLANNING: "bg-slate-100 text-slate-700",
  ACTIVE: "bg-emerald-50 text-emerald-700",
  ON_HOLD: "bg-amber-50 text-amber-700",
  COMPLETED: "bg-blue-50 text-blue-700",
  CANCELLED: "bg-red-50 text-red-700",
};

const formatDate = (date) => {
  if (!date) return "Not set";
  const parsed = new Date(`${date}`.slice(0, 10) + "T00:00:00");
  return Number.isNaN(parsed.getTime())
    ? "Not set"
    : parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const getErrorMessage = (err, fallback) =>
  err.response?.data?.message || err.response?.data?.error || fallback;

export default function Projects() {
  const { selectedOrganization } = useAuth();
  const role = selectedOrganization?.role;

  const canManage = role === "ORG_ADMIN" || role === "PROJECT_MANAGER";
  const canDelete = role === "ORG_ADMIN";

  const [projects, setProjects] = useState([]);
  const [workspaces, setWorkspaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [workspaceFilter, setWorkspaceFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [projectData, workspaceData] = await Promise.all([
        projectService.getAll(workspaceFilter),
        workspaceService.getAll(),
      ]);

      setProjects(Array.isArray(projectData) ? projectData : []);
      setWorkspaces(Array.isArray(workspaceData) ? workspaceData : []);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load projects."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [workspaceFilter, selectedOrganization?.organizationId]);

  const openCreateModal = () => {
    setEditingProject(null);
    setForm({
      ...EMPTY_FORM,
      workspaceId: workspaceFilter || workspaces[0]?.id || "",
    });
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (project) => {
    setEditingProject(project);
    setForm({
      workspaceId: project.workspaceId || "",
      name: project.name || "",
      projectKey: project.projectKey || "",
      description: project.description || "",
      startDate: project.startDate || "",
      dueDate: project.dueDate || "",
      status: project.status || "PLANNING",
    });
    setError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingProject(null);
    setForm(EMPTY_FORM);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.name.trim()) {
      setError("Project name is required.");
      return;
    }

    if (!editingProject && !form.workspaceId) {
      setError("Please select a workspace.");
      return;
    }

    if (!editingProject && !form.projectKey.trim()) {
      setError("Project key is required.");
      return;
    }

    if (
      !editingProject &&
      !/^[A-Z][A-Z0-9_-]*$/.test(form.projectKey.trim().toUpperCase())
    ) {
      setError(
        "Project key must start with a letter and contain only letters, numbers, hyphens or underscores.",
      );
      return;
    }

    if (form.startDate && form.dueDate && form.dueDate < form.startDate) {
      setError("Due date cannot be before start date.");
      return;
    }

    setSaving(true);

    try {
      if (editingProject) {
        await projectService.update(editingProject.id, {
          name: form.name.trim(),
          description: form.description.trim(),
          status: form.status,
          startDate: form.startDate || null,
          dueDate: form.dueDate || null,
        });
        setSuccess("Project updated successfully.");
      } else {
        await projectService.create({
          workspaceId: form.workspaceId,
          name: form.name.trim(),
          projectKey: form.projectKey.trim().toUpperCase(),
          description: form.description.trim(),
          startDate: form.startDate || null,
          dueDate: form.dueDate || null,
        });
        setSuccess("Project created successfully.");
      }

      setModalOpen(false);
      setEditingProject(null);
      setForm(EMPTY_FORM);
      await loadData();
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to save project. Please try again."),
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (project) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete project "${project.name}" (${project.projectKey})?`,
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await projectService.delete(project.id);
      setProjects((current) =>
        current.filter((item) => item.id !== project.id),
      );
      setSuccess("Project deleted successfully.");
    } catch (err) {
      setError(getErrorMessage(err, "Unable to delete project."));
    }
  };

  const filteredProjects = useMemo(() => {
    const term = search.toLowerCase();

    return projects.filter((project) => {
      const matchesSearch =
        project.name?.toLowerCase().includes(term) ||
        project.projectKey?.toLowerCase().includes(term) ||
        project.description?.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "ALL" || project.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [projects, search, statusFilter]);

  const counts = useMemo(
    () => ({
      total: projects.length,
      active: projects.filter((p) => p.status === "ACTIVE").length,
      planning: projects.filter((p) => p.status === "PLANNING").length,
      completed: projects.filter((p) => p.status === "COMPLETED").length,
    }),
    [projects],
  );

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            Project management
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Projects
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Plan, organize and track your organization's projects.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={loadData}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <RefreshCw size={16} /> Refresh
          </button>

          {canManage && (
            <button
              onClick={openCreateModal}
              disabled={workspaces.length === 0}
              title={workspaces.length === 0 ? "Create a workspace first" : ""}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={17} /> Create Project
            </button>
          )}
        </div>
      </div>

      {/* Alerts */}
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

      {/* Summary cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Projects",
            value: counts.total,
            color: "bg-indigo-50 text-indigo-600",
          },
          {
            label: "Active Projects",
            value: counts.active,
            color: "bg-emerald-50 text-emerald-600",
          },
          {
            label: "In Planning",
            value: counts.planning,
            color: "bg-amber-50 text-amber-600",
          },
          {
            label: "Completed",
            value: counts.completed,
            color: "bg-blue-50 text-blue-600",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">{item.label}</p>
              <div className={`rounded-xl p-3 ${item.color}`}>
                <FolderKanban size={20} />
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {item.value}
            </p>
          </div>
        ))}
      </section>

      {/* Filters */}
      <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by project name, key or description..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <select
            value={workspaceFilter}
            onChange={(e) => setWorkspaceFilter(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
          >
            <option value="">All Workspaces</option>
            {workspaces.map((workspace) => (
              <option key={workspace.id} value={workspace.id}>
                {workspace.name}
              </option>
            ))}
          </select>

          <div className="relative">
            <Filter
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-indigo-500"
            >
              <option value="ALL">All Statuses</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Project cards */}
      {loading ? (
        <div className="flex min-h-60 items-center justify-center text-sm text-slate-500">
          <RefreshCw size={18} className="mr-2 animate-spin" />
          Loading projects...
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 text-center">
          <div className="rounded-2xl bg-slate-100 p-4 text-slate-500">
            <FolderKanban size={30} />
          </div>
          <h3 className="mt-4 font-semibold text-slate-800">
            {search || statusFilter !== "ALL" || workspaceFilter
              ? "No matching projects"
              : "No projects yet"}
          </h3>
          <p className="mt-2 max-w-sm text-sm text-slate-500">
            Create a project to start tracking your team's work.
          </p>
          {canManage && workspaces.length > 0 && (
            <button
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus size={16} /> Create Project
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => {
            const workspace = workspaces.find(
              (item) => item.id === project.workspaceId,
            );

            return (
              <article
                key={project.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                      <FolderKanban size={22} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold tracking-wider text-indigo-600">
                        {project.projectKey}
                      </p>
                      <h3 className="mt-1 truncate font-bold text-slate-900">
                        {project.name}
                      </h3>
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-1">
                    {canManage && (
                      <button
                        onClick={() => openEditModal(project)}
                        title="Edit project"
                        className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <Pencil size={16} />
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => handleDelete(project)}
                        title="Delete project"
                        className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>

                <p className="mt-4 min-h-10 text-sm leading-5 text-slate-500">
                  {project.description || "No project description provided."}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[project.status] || STATUS_STYLES.PLANNING}`}
                  >
                    {(project.status || "PLANNING").replaceAll("_", " ")}
                  </span>
                  <span className="max-w-40 truncate text-xs text-slate-500">
                    {workspace?.name || "Workspace"}
                  </span>
                </div>

                <div className="mt-5 space-y-2 border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <CalendarDays size={14} />
                    Start: {formatDate(project.startDate)}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <CalendarDays size={14} />
                    Due: {formatDate(project.dueDate)}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="text-xs text-slate-500">
        Showing {filteredProjects.length} of {projects.length} projects
      </p>

      {/* Create / Edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingProject ? "Edit Project" : "Create Project"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {editingProject
                    ? "Update project information and status."
                    : "Enter the details to create a new project."}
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
                <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={17} /> {error}
                </div>
              )}

              {!editingProject && (
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Workspace <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={form.workspaceId}
                    onChange={(e) =>
                      setForm({ ...form, workspaceId: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  >
                    <option value="">Select workspace</option>
                    {workspaces.map((workspace) => (
                      <option key={workspace.id} value={workspace.id}>
                        {workspace.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Project Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    maxLength={150}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Website Development"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Project Key{" "}
                    {!editingProject && <span className="text-red-500">*</span>}
                  </label>
                  <input
                    maxLength={30}
                    disabled={!!editingProject}
                    value={form.projectKey}
                    onChange={(e) => {
                      const value = e.target.value
                        .toUpperCase()
                        .replace(/[^A-Z0-9_-]/g, "");

                      setForm({
                        ...form,
                        projectKey: value,
                      });
                    }}
                    placeholder="e.g. WEB"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm uppercase outline-none focus:border-indigo-500 disabled:bg-slate-100 disabled:text-slate-500"
                  />
                  {editingProject && (
                    <p className="mt-1 text-xs text-slate-400">
                      Project key cannot be changed.
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Describe the project..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                />
                <p className="mt-1 text-right text-xs text-slate-400">
                  {form.description.length}/1000
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) =>
                      setForm({ ...form, startDate: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Due Date
                  </label>
                  <input
                    type="date"
                    min={form.startDate || undefined}
                    value={form.dueDate}
                    onChange={(e) =>
                      setForm({ ...form, dueDate: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {editingProject && (
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Project Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status.replaceAll("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>
              )}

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
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingProject
                      ? "Update Project"
                      : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
