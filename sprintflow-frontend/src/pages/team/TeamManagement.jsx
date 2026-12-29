
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  UserPlus,
  Users,
  Mail,
  RefreshCw,
  Search,
  X,
  ShieldCheck,
  Clock3,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Copy,
  Ban,
} from "lucide-react";

import { invitationService } from "../../services/invitationService";

const ROLES = [
  { value: "PROJECT_MANAGER", label: "Project Manager" },
  { value: "TEAM_MEMBER", label: "Team Member" },
];

const formatLabel = (value = "") =>
  value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  "Something went wrong. Please try again.";

const statusStyles = {
  PENDING: "bg-amber-100 text-amber-700",
  ACCEPTED: "bg-emerald-100 text-emerald-700",
  REVOKED: "bg-red-100 text-red-700",
  EXPIRED: "bg-slate-100 text-slate-600",
};

const getInvitationStatus = (invitation) => {
  if (
    invitation.status === "PENDING" &&
    invitation.expiresAt &&
    new Date(invitation.expiresAt).getTime() < Date.now()
  ) {
    return "EXPIRED";
  }

  return invitation.status;
};

export default function TeamManagement() {
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("TEAM_MEMBER");

  const [createdInvitation, setCreatedInvitation] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadInvitations = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await invitationService.getAll();
      setInvitations(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInvitations();
  }, [loadInvitations]);

  const filteredInvitations = useMemo(() => {
    const term = search.trim().toLowerCase();

    return invitations.filter((invitation) => {
      const status = getInvitationStatus(invitation);

      const matchesSearch =
        !term ||
        invitation.email?.toLowerCase().includes(term) ||
        invitation.role?.toLowerCase().includes(term);

      const matchesStatus = !statusFilter || status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [invitations, search, statusFilter]);

  const counts = useMemo(() => {
    const result = {
      total: invitations.length,
      pending: 0,
      accepted: 0,
      revoked: 0,
      expired: 0,
    };

    invitations.forEach((invitation) => {
      const status = getInvitationStatus(invitation);

      if (status === "PENDING") result.pending += 1;
      if (status === "ACCEPTED") result.accepted += 1;
      if (status === "REVOKED") result.revoked += 1;
      if (status === "EXPIRED") result.expired += 1;
    });

    return result;
  }, [invitations]);

  const openModal = () => {
    setEmail("");
    setRole("TEAM_MEMBER");
    setCreatedInvitation(null);
    setError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setCreatedInvitation(null);
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Email address is required.");
      return;
    }

    setSaving(true);

    try {
      const response = await invitationService.create({
        email: email.trim().toLowerCase(),
        role,
      });

      setCreatedInvitation(response);
      setSuccess("Invitation created successfully.");
      await loadInvitations();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleRevoke = async (invitation) => {
    if (
      !window.confirm(
        `Are you sure you want to revoke the invitation for ${invitation.email}?`
      )
    ) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await invitationService.revoke(invitation.id);
      setSuccess("Invitation revoked successfully.");
      await loadInvitations();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleCopyToken = async () => {
    const token = createdInvitation?.token;

    if (!token) return;

    try {
      await navigator.clipboard.writeText(token);
      setSuccess("Invitation token copied.");
    } catch {
      setError("Unable to copy token. Please copy it manually.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Team Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage organization invitations and team access.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={loadInvitations}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={openModal}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <UserPlus size={17} />
            Invite Member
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

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Invitations",
            value: counts.total,
            icon: Mail,
            bg: "bg-indigo-50",
            color: "text-indigo-600",
          },
          {
            label: "Pending",
            value: counts.pending,
            icon: Clock3,
            bg: "bg-amber-50",
            color: "text-amber-600",
          },
          {
            label: "Accepted",
            value: counts.accepted,
            icon: CheckCircle2,
            bg: "bg-emerald-50",
            color: "text-emerald-600",
          },
          {
            label: "Revoked / Expired",
            value: counts.revoked + counts.expired,
            icon: XCircle,
            bg: "bg-red-50",
            color: "text-red-600",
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
                    {loading ? "—" : item.value}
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

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2">
        <div className="relative">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by email or role..."
            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
        >
          <option value="">All invitation statuses</option>
          <option value="PENDING">Pending</option>
          <option value="ACCEPTED">Accepted</option>
          <option value="REVOKED">Revoked</option>
          <option value="EXPIRED">Expired</option>
        </select>
      </div>

      {/* Invitation table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <Users size={18} className="text-indigo-600" />
            <h2 className="font-semibold text-slate-900">
              Organization Invitations
            </h2>
          </div>

          <span className="text-sm text-slate-500">
            {filteredInvitations.length} records
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-48 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
          </div>
        ) : filteredInvitations.length === 0 ? (
          <div className="flex min-h-56 flex-col items-center justify-center px-4 text-center">
            <Mail size={36} className="text-slate-300" />
            <p className="mt-3 font-medium text-slate-700">
              No invitations found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Send an invitation to add someone to your organization.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Email</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Created</th>
                  <th className="px-5 py-3 font-semibold">Expires</th>
                  <th className="px-5 py-3 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredInvitations.map((invitation) => {
                  const status = getInvitationStatus(invitation);

                  return (
                    <tr key={invitation.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4 font-medium text-slate-800">
                        {invitation.email}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        <span className="inline-flex items-center gap-2">
                          <ShieldCheck
                            size={15}
                            className="text-slate-400"
                          />
                          {formatLabel(invitation.role)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            statusStyles[status] ||
                            "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {formatLabel(status)}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        {formatDate(invitation.createdAt)}
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        {formatDate(invitation.expiresAt)}
                      </td>

                      <td className="px-5 py-4 text-right">
                        {status === "PENDING" && (
                          <button
                            onClick={() => handleRevoke(invitation)}
                            title="Revoke invitation"
                            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            <Ban size={14} />
                            Revoke
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Invite modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Invite Team Member
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Invite an existing SprintFlow user.
                </p>
              </div>

              <button
                onClick={closeModal}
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

              {!createdInvitation ? (
                <>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Email Address *
                    </label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="employee@example.com"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                    />
                    <p className="mt-1 text-xs text-slate-400">
                      The user must already have a SprintFlow account.
                    </p>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Organization Role *
                    </label>
                    <select
                      value={role}
                      onChange={(event) => setRole(event.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                    >
                      {ROLES.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                    <button
                      type="button"
                      onClick={closeModal}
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
                      {saving ? "Sending..." : "Create Invitation"}
                    </button>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                    <CheckCircle2
                      size={24}
                      className="text-emerald-600"
                    />
                    <p className="mt-2 font-semibold text-emerald-800">
                      Invitation created
                    </p>
                    <p className="mt-1 text-sm text-emerald-700">
                      Share the invitation token securely with the invited
                      user. Your backend currently returns the token but does
                      not show an email-sending integration.
                    </p>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Invitation Token
                    </label>

                    <div className="flex gap-2">
                      <input
                        readOnly
                        value={createdInvitation.token || ""}
                        className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700"
                      />

                      <button
                        type="button"
                        onClick={handleCopyToken}
                        disabled={!createdInvitation.token}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                      >
                        <Copy size={15} />
                        Copy
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-end border-t border-slate-100 pt-5">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
