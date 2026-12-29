
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bell,
  Check,
  CheckCheck,
  Clock,
  FolderKanban,
  ListTodo,
  RefreshCw,
  User,
  Inbox,
  AlertCircle,
} from "lucide-react";
import { notificationService } from "../../services/notificationService";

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

  if (type.includes("TASK")) return ListTodo;
  if (type.includes("PROJECT")) return FolderKanban;

  return Bell;
};

const getTypeStyle = (type) => {
  const value = (type || "").toUpperCase();

  if (value.includes("TASK")) {
    return "bg-blue-50 text-blue-700";
  }

  if (value.includes("PROJECT")) {
    return "bg-purple-50 text-purple-700";
  }

  if (value.includes("COMMENT")) {
    return "bg-amber-50 text-amber-700";
  }

  return "bg-slate-100 text-slate-700";
};

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState("");

  const loadNotifications = useCallback(async () => {
    try {
      setError("");

      const [notificationData, countData] = await Promise.all([
        notificationService.getAll(),
        notificationService.getUnreadCount(),
      ]);

      setNotifications(
        Array.isArray(notificationData) ? notificationData : []
      );

      setUnreadCount(Number(countData) || 0);
    } catch (err) {
      console.error("Failed to load notifications:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load notifications. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const filteredNotifications = useMemo(() => {
    if (filter === "UNREAD") {
      return notifications.filter((item) => !item.isRead);
    }

    if (filter === "READ") {
      return notifications.filter((item) => item.isRead);
    }

    return notifications;
  }, [notifications, filter]);

  const handleMarkAsRead = async (notificationId) => {
    try {
      setProcessingId(notificationId);

      await notificationService.markAsRead(notificationId);

      setNotifications((previous) =>
        previous.map((item) =>
          item.id === notificationId
            ? { ...item, isRead: true }
            : item
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
      setError(
        err.response?.data?.message ||
        "Unable to update notification."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0) return;

    try {
      setMarkingAll(true);
      setError("");

      await notificationService.markAllAsRead();

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true }))
      );

      setUnreadCount(0);
    } catch (err) {
      console.error("Failed to mark all notifications as read:", err);
      setError(
        err.response?.data?.message ||
        "Unable to mark all notifications as read."
      );
    } finally {
      setMarkingAll(false);
    }
  };

  const readCount = notifications.length - unreadCount;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
              <Bell size={24} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Notifications
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Stay updated with your workspace activities.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={loadNotifications}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={handleMarkAllAsRead}
            disabled={unreadCount === 0 || markingAll}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCheck size={16} />
            {markingAll ? "Updating..." : "Mark all as read"}
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Total notifications
            </p>
            <Bell className="text-indigo-500" size={20} />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {notifications.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Unread notifications
            </p>
            <Inbox className="text-amber-500" size={20} />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {unreadCount}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Read notifications
            </p>
            <CheckCheck className="text-emerald-500" size={20} />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {readCount}
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-slate-900">
            Recent notifications
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Manage your notifications and updates.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { label: "All", value: "ALL" },
            { label: "Unread", value: "UNREAD" },
            { label: "Read", value: "READ" },
          ].map((item) => (
            <button
              key={item.value}
              onClick={() => setFilter(item.value)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                filter === item.value
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Notification list */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {loading ? (
          <div className="flex items-center justify-center gap-3 p-12 text-slate-500">
            <RefreshCw size={20} className="animate-spin" />
            Loading notifications...
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-4 rounded-full bg-slate-100 p-4">
              <Bell size={30} className="text-slate-400" />
            </div>

            <h3 className="font-semibold text-slate-800">
              {filter === "UNREAD"
                ? "No unread notifications"
                : filter === "READ"
                ? "No read notifications"
                : "No notifications yet"}
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              You're all caught up!
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredNotifications.map((notification) => {
              const EntityIcon = getEntityIcon(notification.entityType);

              return (
                <div
                  key={notification.id}
                  className={`flex flex-col gap-4 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-start ${
                    !notification.isRead ? "bg-indigo-50/40" : "bg-white"
                  }`}
                >
                  <div className="relative shrink-0">
                    <div className="rounded-xl bg-slate-100 p-3 text-slate-600">
                      <EntityIcon size={21} />
                    </div>

                    {!notification.isRead && (
                      <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-indigo-600" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-900">
                        {notification.title}
                      </h3>

                      {!notification.isRead && (
                        <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700">
                          New
                        </span>
                      )}

                      {notification.type && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${getTypeStyle(
                            notification.type
                          )}`}
                        >
                          {notification.type.replaceAll("_", " ")}
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {notification.message}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                      {notification.actorName && (
                        <span className="inline-flex items-center gap-1">
                          <User size={14} />
                          {notification.actorName}
                        </span>
                      )}

                      <span className="inline-flex items-center gap-1">
                        <Clock size={14} />
                        {formatDate(notification.createdAt)}
                      </span>

                      {notification.entityType && (
                        <span className="rounded-md bg-slate-100 px-2 py-1">
                          {notification.entityType}
                          {notification.entityId
                            ? ` • ${notification.entityId}`
                            : ""}
                        </span>
                      )}
                    </div>
                  </div>

                  {!notification.isRead && (
                    <button
                      onClick={() => handleMarkAsRead(notification.id)}
                      disabled={processingId === notification.id}
                      title="Mark as read"
                      className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50"
                    >
                      <Check size={16} />
                      {processingId === notification.id
                        ? "Updating..."
                        : "Mark as read"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
