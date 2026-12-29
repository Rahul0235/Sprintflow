import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  RefreshCw,
  CalendarDays,
  Target,
  Play,
  CheckCircle2,
  ClipboardList,
  Trash2,
  X,
  AlertCircle,
  Layers3,
  ListTodo,
} from "lucide-react";

import { sprintService } from "../../services/sprintService";
import { projectService } from "../../services/projectService";
import { taskService } from "../../services/taskService";

const emptyForm = {
  name: "",
  goal: "",
  startDate: "",
  endDate: "",
};

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  "Something went wrong. Please try again.";

const formatDate = (date) => {
  if (!date) return "—";
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const statusStyles = {
  PLANNED: "bg-slate-100 text-slate-700",
  ACTIVE: "bg-blue-100 text-blue-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
};

export default function Sprints() {
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [sprints, setSprints] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingData, setLoadingData] = useState(false);
  const [saving, setSaving] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [selectedSprint, setSelectedSprint] = useState(null);
  const [selectedTaskId, setSelectedTaskId] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedProject = useMemo(
    () => projects.find((project) => project.id === projectId),
    [projects, projectId],
  );

  const loadData = useCallback(async (id) => {
    if (!id) {
      setSprints([]);
      setTasks([]);
      return;
    }

    setLoadingData(true);
    setError("");

    try {
      const [sprintData, taskData] = await Promise.all([
        sprintService.getAll(id),
        taskService.getAll({ projectId: id }),
      ]);

      setSprints(Array.isArray(sprintData) ? sprintData : []);
      setTasks(Array.isArray(taskData) ? taskData : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const loadProjects = async () => {
      setLoadingProjects(true);

      try {
        const data = await projectService.getAll();
        if (!active) return;

        const list = Array.isArray(data) ? data : [];
        setProjects(list);

        if (list.length > 0) {
          setProjectId((current) =>
            list.some((project) => project.id === current)
              ? current
              : list[0].id,
          );
        } else {
          setProjectId("");
        }
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoadingProjects(false);
      }
    };

    loadProjects();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (projectId) {
      loadData(projectId);
    } else {
      setSprints([]);
      setTasks([]);
    }
  }, [projectId, loadData]);

  const taskCounts = useMemo(() => {
    const result = {};

    sprints.forEach((sprint) => {
      const sprintTasks = tasks.filter((task) => task.sprintId === sprint.id);

      const completed = sprintTasks.filter(
        (task) => task.status === "DONE",
      ).length;

      result[sprint.id] = {
        total: sprintTasks.length,
        completed,
        percentage:
          sprintTasks.length > 0
            ? Math.round((completed / sprintTasks.length) * 100)
            : 0,
      };
    });

    return result;
  }, [sprints, tasks]);

  const availableTasks = useMemo(() => {
    if (!selectedSprint) return [];

    return tasks.filter(
      (task) => !task.sprintId || task.sprintId === selectedSprint.id,
    );
  }, [tasks, selectedSprint]);

  const openCreateModal = () => {
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const closeCreateModal = () => {
    if (saving) return;
    setModalOpen(false);
    setForm(emptyForm);
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!projectId) {
      setError("Please select a project.");
      return;
    }

    if (form.endDate < form.startDate) {
      setError("Sprint end date cannot be before start date.");
      return;
    }

    setSaving(true);

    try {
      await sprintService.create({
        projectId,
        name: form.name.trim(),
        goal: form.goal.trim(),
        startDate: form.startDate,
        endDate: form.endDate,
      });

      setModalOpen(false);
      setForm(emptyForm);
      setSuccess("Sprint created successfully.");
      await loadData(projectId);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleStart = async (sprint) => {
    if (!window.confirm(`Start sprint "${sprint.name}"?`)) return;

    setError("");
    setSuccess("");

    try {
      await sprintService.start(sprint.id);
      setSuccess("Sprint started successfully.");
      await loadData(projectId);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleComplete = async (sprint) => {
    if (!window.confirm(`Complete sprint "${sprint.name}"?`)) return;

    setError("");
    setSuccess("");

    try {
      await sprintService.complete(sprint.id);
      setSuccess("Sprint completed successfully.");
      await loadData(projectId);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleAssign = async (sprint) => {
    if (!selectedTaskId) {
      setError("Please select a task.");
      return;
    }

    setError("");
    setSuccess("");

    try {
      await sprintService.assignTask(sprint.id, selectedTaskId);
      setSelectedTaskId("");
      setSuccess("Task assigned to sprint.");
      await loadData(projectId);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleRemoveTask = async (sprint, task) => {
    if (!window.confirm(`Remove "${task.title}" from this sprint?`)) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await sprintService.removeTask(sprint.id, task.id);
      setSuccess("Task removed from sprint.");
      await loadData(projectId);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const totalSprints = sprints.length;
  const activeSprints = sprints.filter(
    (sprint) => sprint.status === "ACTIVE",
  ).length;
  const plannedSprints = sprints.filter(
    (sprint) => sprint.status === "PLANNED",
  ).length;
  const completedSprints = sprints.filter(
    (sprint) => sprint.status === "COMPLETED",
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Sprint Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Plan sprints, organize tasks and track delivery progress.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => loadData(projectId)}
            disabled={!projectId || loadingData}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loadingData ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={openCreateModal}
            disabled={!projectId}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Plus size={18} />
            Create Sprint
          </button>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      {/* Project selector */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
          Select Project
        </label>
        <select
          value={projectId}
          onChange={(event) => {
            setProjectId(event.target.value);
            setSuccess("");
            setError("");
          }}
          disabled={loadingProjects || projects.length === 0}
          className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 sm:max-w-md"
        >
          {projects.length === 0 && (
            <option value="">No projects available</option>
          )}
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name} ({project.projectKey})
            </option>
          ))}
        </select>

        {selectedProject?.description && (
          <p className="mt-2 text-xs text-slate-500">
            {selectedProject.description}
          </p>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Sprints",
            value: totalSprints,
            icon: Layers3,
            color: "text-indigo-600",
            bg: "bg-indigo-50",
          },
          {
            label: "Planned",
            value: plannedSprints,
            icon: CalendarDays,
            color: "text-slate-600",
            bg: "bg-slate-100",
          },
          {
            label: "Active",
            value: activeSprints,
            icon: Play,
            color: "text-blue-600",
            bg: "bg-blue-50",
          },
          {
            label: "Completed",
            value: completedSprints,
            icon: CheckCircle2,
            color: "text-emerald-600",
            bg: "bg-emerald-50",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{item.label}</p>
                  <p className="mt-2 text-2xl font-bold text-slate-900">
                    {loadingData ? "—" : item.value}
                  </p>
                </div>
                <div className={`rounded-lg p-3 ${item.bg} ${item.color}`}>
                  <Icon size={21} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Sprint list */}
      {loadingProjects || loadingData ? (
        <div className="flex min-h-56 items-center justify-center rounded-xl border border-slate-200 bg-white">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
        </div>
      ) : !projectId ? (
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-16 text-center">
          <Layers3 size={38} className="mx-auto text-slate-300" />
          <p className="mt-3 font-semibold text-slate-700">
            No projects available
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Create a project before creating a sprint.
          </p>
        </div>
      ) : sprints.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-16 text-center">
          <Target size={38} className="mx-auto text-slate-300" />
          <p className="mt-3 font-semibold text-slate-700">
            No sprints created yet
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Create your first sprint for this project.
          </p>
          <button
            onClick={openCreateModal}
            className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Create Sprint
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {sprints.map((sprint) => {
            const stats = taskCounts[sprint.id] || {
              total: 0,
              completed: 0,
              percentage: 0,
            };

            const sprintTasks = tasks.filter(
              (task) => task.sprintId === sprint.id,
            );

            return (
              <div
                key={sprint.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-start">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-slate-900">
                        {sprint.name}
                      </h2>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          statusStyles[sprint.status] ||
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {sprint.status}
                      </span>
                    </div>

                    {sprint.goal && (
                      <p className="mt-2 text-sm text-slate-600">
                        {sprint.goal}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={14} />
                        {formatDate(sprint.startDate)} –{" "}
                        {formatDate(sprint.endDate)}
                      </span>

                      <span className="inline-flex items-center gap-1.5">
                        <ListTodo size={14} />
                        {stats.total} tasks
                      </span>

                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 size={14} />
                        {stats.completed} completed
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {sprint.status === "PLANNED" && (
                      <button
                        onClick={() => handleStart(sprint)}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        <Play size={14} />
                        Start Sprint
                      </button>
                    )}

                    {sprint.status === "ACTIVE" && (
                      <button
                        onClick={() => handleComplete(sprint)}
                        className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 size={14} />
                        Complete Sprint
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress */}
                <div className="border-b border-slate-100 px-5 py-4">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600">
                      Task completion
                    </span>
                    <span className="font-semibold text-slate-800">
                      {stats.percentage}%
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all"
                      style={{ width: `${stats.percentage}%` }}
                    />
                  </div>
                </div>

                {/* Task assignment */}
                {(sprint.status === "PLANNED" ||
                  sprint.status === "ACTIVE") && (
                  <div className="flex flex-col gap-2 border-b border-slate-100 bg-slate-50/70 p-4 sm:flex-row">
                    <select
                      value={
                        selectedSprint?.id === sprint.id ? selectedTaskId : ""
                      }
                      onChange={(event) => {
                        setSelectedSprint(sprint);
                        setSelectedTaskId(event.target.value);
                      }}
                      className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                    >
                      <option value="">Select a task to assign</option>
                      {tasks
                        .filter(
                          (task) =>
                            !task.sprintId || task.sprintId === sprint.id,
                        )
                        .map((task) => (
                          <option key={task.id} value={task.id}>
                            {task.title}
                            {task.sprintId === sprint.id
                              ? " (Already assigned)"
                              : ""}
                          </option>
                        ))}
                    </select>

                    <button
                      onClick={() => handleAssign(sprint)}
                      disabled={
                        !selectedTaskId ||
                        selectedSprint?.id !== sprint.id ||
                        tasks.some(
                          (task) =>
                            task.id === selectedTaskId &&
                            task.sprintId === sprint.id,
                        )
                      }
                      className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Assign Task
                    </button>
                  </div>
                )}

                {/* Assigned task list */}
                <div className="p-5">
                  <h3 className="mb-3 text-sm font-semibold text-slate-800">
                    Assigned Tasks ({sprintTasks.length})
                  </h3>

                  {sprintTasks.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-slate-200 px-4 py-7 text-center text-sm text-slate-400">
                      No tasks assigned to this sprint.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {sprintTasks.map((task) => (
                        <div
                          key={task.id}
                          className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                        >
                          <div className="min-w-0">
                            <p className="break-words text-sm font-medium text-slate-800">
                              {task.title}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                              <span>{task.status}</span>
                              <span>•</span>
                              <span>{task.priority}</span>
                              {task.assigneeName && (
                                <>
                                  <span>•</span>
                                  <span>{task.assigneeName}</span>
                                </>
                              )}
                            </div>
                          </div>

                          {(sprint.status === "PLANNED" ||
                            sprint.status === "ACTIVE") && (
                            <button
                              onClick={() => handleRemoveTask(sprint, task)}
                              title="Remove from sprint"
                              className="self-start rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 sm:self-auto"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Sprint Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Create Sprint
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Set the sprint goal and schedule.
                </p>
              </div>

              <button
                onClick={closeCreateModal}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4 p-6">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Sprint Name *
                </label>
                <input
                  required
                  maxLength={150}
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="e.g. Sprint 1"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Sprint Goal
                </label>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={form.goal}
                  onChange={(event) =>
                    setForm({ ...form, goal: event.target.value })
                  }
                  placeholder="What should the team achieve?"
                  className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Start Date *
                  </label>
                  <input
                    required
                    type="date"
                    value={form.startDate}
                    onChange={(event) =>
                      setForm({ ...form, startDate: event.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    End Date *
                  </label>
                  <input
                    required
                    type="date"
                    min={form.startDate || undefined}
                    value={form.endDate}
                    onChange={(event) =>
                      setForm({ ...form, endDate: event.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={closeCreateModal}
                  disabled={saving}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {saving ? "Creating..." : "Create Sprint"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
