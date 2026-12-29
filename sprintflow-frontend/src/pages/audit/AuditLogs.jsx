
import { useCallback, useEffect, useState } from "react";
import {
  ShieldCheck,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  User,
  CalendarDays,
  Filter,
  AlertCircle,
  ListTodo,
  FolderKanban,
  Activity,
  FileSearch,
} from "lucide-react";
import { auditLogService } from "../../services/auditLogService";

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

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [entityType, setEntityType] = useState("");

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAuditLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await auditLogService.getAll({
        page,
        size: PAGE_SIZE,
        entityType: entityType || undefined,
      });

      setLogs(response.content || []);
      setTotalPages(response.totalPages || 0);
      setTotalElements(response.totalElements || 0);
    } catch (err) {
      console.error("Failed to load audit logs:", err);

      if (err.response?.status === 403) {
        setError(
          "Access denied. Only organization administrators can view audit logs."
        );
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to load audit logs. Please try again."
        );
      }

      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [page, entityType]);

  useEffect(() => {
    loadAuditLogs();
  }, [loadAuditLogs]);

  const handleFilterChange = (value) => {
    setEntityType(value);
    setPage(0);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
            <ShieldCheck size={24} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Audit Logs
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Monitor and review organization activities.
            </p>
          </div>
        </div>

        <button
          onClick={loadAuditLogs}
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
              Total audit records
            </p>

            <p className="mt-2 text-3xl font-bold text-slate-900">
              {totalElements}
            </p>
          </div>

          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <FileSearch size={24} />
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-slate-900">
            Organization audit history
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Latest records appear first.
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

      {/* Audit list */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-slate-500">
            <RefreshCw size={20} className="animate-spin" />
            Loading audit logs...
          </div>
        ) : logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 rounded-full bg-slate-100 p-4">
              <ShieldCheck size={30} className="text-slate-400" />
            </div>

            <h3 className="font-semibold text-slate-800">
              No audit records found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Organization activity records will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {logs.map((item) => {
              const EntityIcon = getEntityIcon(item.entityType);

              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-4 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-start"
                >
                  <div className="shrink-0 rounded-xl bg-indigo-50 p-3 text-indigo-600">
                    <EntityIcon size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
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
                      {item.details || "No additional details"}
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
                        <span className="rounded bg-slate-100 px-2 py-1">
                          ID: {item.entityId}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 0 && (
          <div className="flex flex-col gap-3 border-t border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
              Page {page + 1} of {totalPages} · {totalElements} records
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
