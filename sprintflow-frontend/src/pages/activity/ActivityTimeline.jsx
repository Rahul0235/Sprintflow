
import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  User,
  FolderKanban,
  ListTodo,
  CalendarDays,
  AlertCircle,
  Filter,
  X,
} from "lucide-react";
import { activityLogService } from "../../services/activityLogService";

const PAGE_SIZE = 20;

const formatDate = (value) => {
  if (!value) return "Unknown date";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Unknown date";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getEntityIcon = (entityType) => {
  const type = (entityType || "").toUpperCase();

  if (type === "TASK") return ListTodo;
  if (type === "PROJECT") return FolderKanban;

  return Activity;
};

const getActionColor = (action) => {
  const value = (action || "").toUpperCase();

  if (value.includes("CREATED")) {
    return "bg-emerald-100 text-emerald-700";
  }

  if (value.includes("DELETED")) {
    return "bg-red-100 text-red-700";
  }

  if (value.includes("UPDATED")) {
    return "bg-blue-100 text-blue-700";
  }

  return "bg-slate-100 text-slate-700";
};

export default function ActivityTimeline() {
  const [activities, setActivities] = useState([]);
  const [entityType, setEntityType] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadActivities = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await activityLogService.getAll({
        entityType: entityType || undefined,
        page,
        size: PAGE_SIZE,
      });

      setActivities(response.content || []);
      setTotalPages(response.totalPages || 0);
      setTotalElements(response.totalElements || 0);
    } catch (err) {
      console.error("Failed to load activity timeline:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load activity timeline. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [entityType, page]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  // Filter currently loaded activities by selected date
  const displayedActivities = selectedDate
    ? activities.filter((item) => {
        if (!item.createdAt) return false;

        const activityDate = new Date(item.createdAt);

        if (Number.isNaN(activityDate.getTime())) return false;

        const year = activityDate.getFullYear();
        const month = String(activityDate.getMonth() + 1).padStart(2, "0");
        const day = String(activityDate.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}` === selectedDate;
      })
    : activities;

  const handleFilterChange = (value) => {
    setEntityType(value);
    setPage(0);
  };

  const handleDateChange = (value) => {
    setSelectedDate(value);
    setShowDatePicker(false);
  };

  const clearDateFilter = () => {
    setSelectedDate("");
    setShowDatePicker(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
            <Activity size={24} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Activity Timeline
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Track activities and changes across your organization.
            </p>
          </div>
        </div>

        <button
          onClick={loadActivities}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">
              Total recorded activities
            </p>

            <p className="mt-2 text-3xl font-bold text-slate-900">
              {selectedDate
                ? displayedActivities.length
                : totalElements}
            </p>

            {selectedDate && (
              <p className="mt-1 text-xs text-slate-500">
                Activities on selected date
              </p>
            )}
          </div>

          {/* Working calendar button */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setShowDatePicker((previous) => !previous)
              }
              className={`rounded-xl p-3 transition ${
                selectedDate
                  ? "bg-indigo-600 text-white hover:bg-indigo-700"
                  : "bg-indigo-50 text-indigo-600 hover:bg-indigo-100"
              }`}
              title="Filter activities by date"
            >
              <CalendarDays size={24} />
            </button>

            {showDatePicker && (
              <div className="absolute right-0 top-14 z-30 w-64 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
                <div className="mb-3 flex items-center justify-between">
                  <label className="text-sm font-semibold text-slate-800">
                    Select activity date
                  </label>

                  <button
                    type="button"
                    onClick={() => setShowDatePicker(false)}
                    className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X size={16} />
                  </button>
                </div>

                <input
                  type="date"
                  value={selectedDate}
                  onChange={(event) =>
                    handleDateChange(event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />

                <button
                  type="button"
                  onClick={clearDateFilter}
                  disabled={!selectedDate}
                  className="mt-3 w-full rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Clear date filter
                </button>
              </div>
            )}
          </div>
        </div>

        {selectedDate && (
          <div className="mt-4 flex items-center justify-between rounded-lg bg-indigo-50 px-3 py-2">
            <p className="text-sm text-indigo-700">
              Date filter: <strong>{selectedDate}</strong>
            </p>

            <button
              onClick={clearDateFilter}
              className="text-sm font-medium text-indigo-700 hover:text-indigo-900"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Entity Type Filter */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-slate-900">
            Organization activities
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Latest activities appear first.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Filter size={17} className="text-slate-500" />

          <select
            value={entityType}
            onChange={(event) =>
              handleFilterChange(event.target.value)
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-500"
          >
            <option value="">All activities</option>
            <option value="TASK">Tasks</option>
            <option value="PROJECT">Projects</option>
            <option value="WORKSPACE">Workspaces</option>
          </select>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Timeline */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-slate-500">
            <RefreshCw size={20} className="animate-spin" />
            Loading activities...
          </div>
        ) : displayedActivities.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 rounded-full bg-slate-100 p-4">
              <Activity size={30} className="text-slate-400" />
            </div>

            <h3 className="font-semibold text-slate-800">
              No activities found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {selectedDate
                ? "No activities were found for the selected date on this page."
                : "Activities will appear here when organization members perform actions."}
            </p>

            {selectedDate && (
              <button
                onClick={clearDateFilter}
                className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Clear date filter
              </button>
            )}
          </div>
        ) : (
          <div className="relative">
            <div className="absolute bottom-5 left-[19px] top-5 w-px bg-slate-200" />

            <div className="space-y-7">
              {displayedActivities.map((item) => {
                const EntityIcon = getEntityIcon(item.entityType);

                return (
                  <div
                    key={item.id}
                    className="relative flex gap-4"
                  >
                    <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-4 border-white bg-indigo-100 text-indigo-600">
                      <EntityIcon size={17} />
                    </div>

                    <div className="min-w-0 flex-1 rounded-xl border border-slate-100 bg-slate-50 p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-900">
                          {item.actorName || "Unknown user"}
                        </span>

                        <span
                          className={`rounded-full px-2 py-1 text-xs font-medium ${getActionColor(
                            item.action
                          )}`}
                        >
                          {(item.action || "ACTIVITY").replaceAll(
                            "_",
                            " "
                          )}
                        </span>
                      </div>

                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {item.details || "Activity recorded"}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <User size={14} />
                          {item.entityType}
                        </span>

                        <span className="inline-flex items-center gap-1">
                          <CalendarDays size={14} />
                          {formatDate(item.createdAt)}
                        </span>

                        {item.entityId && (
                          <span className="rounded bg-white px-2 py-1">
                            ID: {item.entityId}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 0 && (
          <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
              Page {page + 1} of {totalPages} · {totalElements} activities
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setPage((previous) => Math.max(0, previous - 1))
                }
                disabled={page === 0}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <button
                onClick={() =>
                  setPage((previous) =>
                    Math.min(totalPages - 1, previous + 1)
                  )
                }
                disabled={page >= totalPages - 1}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
