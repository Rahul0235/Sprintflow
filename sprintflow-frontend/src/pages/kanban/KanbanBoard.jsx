
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  Check,
  ClipboardList,
  GripVertical,
  RefreshCw,
  Search,
  UserRound,
} from "lucide-react";
import {
  DragDropContext,
  Droppable,
  Draggable,
} from "@hello-pangea/dnd";

import { kanbanService } from "../../services/kanbanService";
import { projectService } from "../../services/projectService";

const STATUSES = [
  "TODO",
  "IN_PROGRESS",
  "IN_REVIEW",
  "DONE",
  "BLOCKED",
];

const STATUS_LABELS = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  IN_REVIEW: "In Review",
  DONE: "Done",
  BLOCKED: "Blocked",
};

const STATUS_STYLES = {
  TODO: "border-t-slate-400",
  IN_PROGRESS: "border-t-blue-500",
  IN_REVIEW: "border-t-amber-500",
  DONE: "border-t-emerald-500",
  BLOCKED: "border-t-red-500",
};

const PRIORITY_STYLES = {
  LOW: "bg-slate-100 text-slate-600",
  MEDIUM: "bg-blue-100 text-blue-700",
  HIGH: "bg-orange-100 text-orange-700",
  URGENT: "bg-red-100 text-red-700",
};

const emptyColumns = () =>
  Object.fromEntries(STATUSES.map((status) => [status, []]));

const formatLabel = (value = "") =>
  value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  "Something went wrong. Please try again.";

export default function KanbanBoard() {
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [columns, setColumns] = useState(emptyColumns);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingBoard, setLoadingBoard] = useState(false);
  const [movingTaskId, setMovingTaskId] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const selectedProject = useMemo(
    () => projects.find((project) => project.id === projectId),
    [projects, projectId]
  );

  const loadBoard = useCallback(async (selectedProjectId) => {
    if (!selectedProjectId) {
      setColumns(emptyColumns());
      return;
    }

    setLoadingBoard(true);
    setError("");

    try {
      const response = await kanbanService.getBoard(selectedProjectId);
      const nextColumns = emptyColumns();

      STATUSES.forEach((status) => {
        nextColumns[status] = Array.isArray(response?.columns?.[status])
          ? response.columns[status]
          : [];
      });

      setColumns(nextColumns);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoadingBoard(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const loadProjects = async () => {
      setLoadingProjects(true);
      setError("");

      try {
        const data = await projectService.getAll();

        if (!active) return;

        const list = Array.isArray(data) ? data : [];
        setProjects(list);

        if (list.length > 0) {
          setProjectId((current) =>
            list.some((project) => project.id === current)
              ? current
              : list[0].id
          );
        } else {
          setProjectId("");
          setColumns(emptyColumns());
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
      loadBoard(projectId);
    } else {
      setColumns(emptyColumns());
    }
  }, [projectId, loadBoard]);

  const totalTasks = STATUSES.reduce(
    (total, status) => total + columns[status].length,
    0
  );

  const filteredColumns = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return columns;

    return Object.fromEntries(
      STATUSES.map((status) => [
        status,
        columns[status].filter((task) =>
          [
            task.title,
            task.description,
            task.assigneeName,
            task.priority,
          ]
            .filter(Boolean)
            .some((value) => value.toLowerCase().includes(term))
        ),
      ])
    );
  }, [columns, search]);

  const handleDragEnd = async (result) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;

    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    const sourceStatus = source.droppableId;
    const destinationStatus = destination.droppableId;

    if (
      !STATUSES.includes(sourceStatus) ||
      !STATUSES.includes(destinationStatus)
    ) {
      return;
    }

    const task = columns[sourceStatus]?.find(
      (item) => item.id === draggableId
    );

    if (!task) return;

    const previousColumns = columns;
    const nextColumns = {
      ...columns,
      [sourceStatus]: [...columns[sourceStatus]],
      [destinationStatus]: [...columns[destinationStatus]],
    };

    const [movedTask] = nextColumns[sourceStatus].splice(source.index, 1);

    nextColumns[destinationStatus].splice(destination.index, 0, {
      ...movedTask,
      status: destinationStatus,
    });

    setColumns(nextColumns);
    setMovingTaskId(draggableId);
    setError("");
    setNotice("");

    try {
      await kanbanService.moveTask(
        draggableId,
        destinationStatus,
        destination.index
      );

      setNotice(`Task moved to ${STATUS_LABELS[destinationStatus]}.`);

      // Reload to use the persisted backend ordering.
      await loadBoard(projectId);
    } catch (err) {
      setColumns(previousColumns);
      setError(getErrorMessage(err));
    } finally {
      setMovingTaskId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Kanban Board
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Visualize task progress and move work across stages.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => loadBoard(projectId)}
            disabled={!projectId || loadingBoard}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loadingBoard ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Project and search controls */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row">
        <div className="flex-1">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Select Project
          </label>
          <select
            value={projectId}
            onChange={(event) => setProjectId(event.target.value)}
            disabled={loadingProjects || projects.length === 0}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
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
        </div>

        <div className="flex-1">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Search Tasks
          </label>
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search title, description, assignee..."
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Project details */}
      {selectedProject && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-slate-800">
              {selectedProject.name}
            </h2>
            <p className="text-xs text-slate-500">
              {selectedProject.projectKey}
              {selectedProject.description
                ? ` · ${selectedProject.description}`
                : ""}
            </p>
          </div>

          <div className="rounded-lg bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700">
            {totalTasks} Total Tasks
          </div>
        </div>
      )}

      {/* Feedback */}
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {notice && !error && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <Check size={17} />
          {notice}
        </div>
      )}

      {/* Board */}
      {loadingProjects || loadingBoard ? (
        <div className="flex min-h-72 items-center justify-center rounded-xl border border-slate-200 bg-white">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
        </div>
      ) : !projectId ? (
        <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white text-center">
          <ClipboardList size={40} className="text-slate-300" />
          <p className="mt-3 font-semibold text-slate-700">
            No projects available
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Create a project before opening its Kanban board.
          </p>
        </div>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-5">
            {STATUSES.map((status) => (
              <div
                key={status}
                className={`min-w-0 rounded-xl border border-slate-200 border-t-4 bg-slate-100/70 ${STATUS_STYLES[status]}`}
              >
                <div className="flex items-center justify-between px-3 py-4">
                  <h3 className="text-sm font-bold text-slate-800">
                    {STATUS_LABELS[status]}
                  </h3>
                  <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 shadow-sm">
                    {filteredColumns[status].length}
                  </span>
                </div>

                <Droppable droppableId={status}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`min-h-40 space-y-3 px-2 pb-3 ${
                        snapshot.isDraggingOver
                          ? "rounded-lg bg-indigo-50"
                          : ""
                      }`}
                    >
                      {filteredColumns[status].map((task, index) => (
                        <Draggable
                          key={task.id}
                          draggableId={task.id}
                          index={index}
                          isDragDisabled={movingTaskId !== null || Boolean(search.trim())}
                        >
                          {(dragProvided, dragSnapshot) => (
                            <div
                              ref={dragProvided.innerRef}
                              {...dragProvided.draggableProps}
                              className={`rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-shadow ${
                                dragSnapshot.isDragging
                                  ? "shadow-lg ring-2 ring-indigo-300"
                                  : "hover:shadow-md"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="break-words text-sm font-semibold text-slate-800">
                                    {task.title}
                                  </p>
                                  {task.description && (
                                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                                      {task.description}
                                    </p>
                                  )}
                                </div>

                                <button
                                  type="button"
                                  {...dragProvided.dragHandleProps}
                                  aria-label={`Drag ${task.title}`}
                                  className="shrink-0 cursor-grab rounded p-1 text-slate-400 hover:bg-slate-100 active:cursor-grabbing"
                                >
                                  <GripVertical size={17} />
                                </button>
                              </div>

                              <div className="mt-3 flex flex-wrap items-center gap-2">
                                <span
                                  className={`rounded-full px-2 py-1 text-[11px] font-semibold ${
                                    PRIORITY_STYLES[task.priority] ||
                                    "bg-slate-100 text-slate-600"
                                  }`}
                                >
                                  {formatLabel(task.priority)}
                                </span>

                                {task.sprintId && (
                                  <span className="rounded-full bg-violet-50 px-2 py-1 text-[11px] font-medium text-violet-700">
                                    Sprint assigned
                                  </span>
                                )}
                              </div>

                              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                                <div
                                  className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500"
                                  title={task.assigneeName || "Unassigned"}
                                >
                                  <UserRound
                                    size={14}
                                    className="shrink-0"
                                  />
                                  <span className="max-w-24 truncate">
                                    {task.assigneeName || "Unassigned"}
                                  </span>
                                </div>

                                {task.dueDate && (
                                  <div className="flex items-center gap-1 text-xs text-slate-500">
                                    <CalendarDays size={13} />
                                    {task.dueDate}
                                  </div>
                                )}
                              </div>

                              {movingTaskId === task.id && (
                                <p className="mt-2 text-xs text-indigo-600">
                                  Saving position...
                                </p>
                              )}
                            </div>
                          )}
                        </Draggable>
                      ))}

                      {provided.placeholder}

                      {filteredColumns[status].length === 0 && (
                        <div className="rounded-lg border border-dashed border-slate-300 px-3 py-8 text-center text-xs text-slate-400">
                          Drop tasks here
                        </div>
                      )}
                    </div>
                  )}
                </Droppable>
              </div>
            ))}
          </div>
        </DragDropContext>
      )}
    </div>
  );
}
