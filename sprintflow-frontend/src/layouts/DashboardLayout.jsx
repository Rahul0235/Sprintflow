import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  FolderKanban,
  CheckSquare,
  Columns3,
  Timer,
  Users,
  Bell,
  Activity,
  Settings,
  CreditCard,
  ClipboardList,
  Building2,
  Menu,
  X,
  LogOut,
  ChevronDown,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const navigation = [
  {
    label: "Overview",
    path: "/dashboard",
    icon: LayoutDashboard,
    roles: ["ORG_ADMIN", "PROJECT_MANAGER", "TEAM_MEMBER"],
  },
  {
    label: "Organizations",
    path: "/organizations",
    icon: Building2,
    roles: ["SUPER_ADMIN"],
  },
  {
    label: "Workspaces",
    path: "/workspaces",
    icon: BriefcaseBusiness,
    roles: ["ORG_ADMIN", "PROJECT_MANAGER", "TEAM_MEMBER", "SUPER_ADMIN"],
  },
  {
    label: "Projects",
    path: "/projects",
    icon: FolderKanban,
    roles: ["ORG_ADMIN", "PROJECT_MANAGER", "TEAM_MEMBER", "SUPER_ADMIN"],
  },
  {
    label: "Tasks",
    path: "/tasks",
    icon: CheckSquare,
    roles: ["ORG_ADMIN", "PROJECT_MANAGER", "TEAM_MEMBER", "SUPER_ADMIN"],
  },
  {
    label: "Kanban Board",
    path: "/kanban",
    icon: Columns3,
    roles: ["ORG_ADMIN", "PROJECT_MANAGER", "TEAM_MEMBER", "SUPER_ADMIN"],
  },
  {
    label: "Sprints",
    path: "/sprints",
    icon: Timer,
    roles: ["ORG_ADMIN", "PROJECT_MANAGER", "TEAM_MEMBER", "SUPER_ADMIN"],
  },
  {
    label: "Team",
    path: "/team",
    icon: Users,
    roles: ["ORG_ADMIN", "PROJECT_MANAGER", "SUPER_ADMIN"],
  },
  {
    label: "Notifications",
    path: "/notifications",
    icon: Bell,
    roles: ["ORG_ADMIN", "PROJECT_MANAGER", "TEAM_MEMBER", "SUPER_ADMIN"],
  },
  {
    label: "Activity",
    path: "/activity",
    icon: Activity,
    roles: ["ORG_ADMIN", "PROJECT_MANAGER", "TEAM_MEMBER", "SUPER_ADMIN"],
  },
  {
    label: "Audit Logs",
    path: "/audit-logs",
    icon: ClipboardList,
    roles: ["ORG_ADMIN", "SUPER_ADMIN"],
  },
  {
    label: "Subscription",
    path: "/subscription",
    icon: CreditCard,
    roles: ["ORG_ADMIN", "SUPER_ADMIN"],
  },
  {
    label: "Settings",
    path: "/settings",
    icon: Settings,
    roles: ["ORG_ADMIN"],
  },
];

export default function DashboardLayout() {
  const {
    user,
    organizations,
    selectedOrganization,
    selectOrganization,
    logout,
  } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [orgOpen, setOrgOpen] = useState(false);

  const navigate = useNavigate();

  const role = selectedOrganization?.role || "";

  const isSuperAdmin = user?.platformRole === "SUPER_ADMIN";

  const effectiveRole = isSuperAdmin ? "SUPER_ADMIN" : role;

  const visibleNavigation = navigation.filter((item) =>
    item.roles.includes(effectiveRole)
  );

  const handleOrganizationChange = async (org) => {
    try {
      await selectOrganization(org);
      setOrgOpen(false);
      setMobileOpen(false);
      navigate("/dashboard");
    } catch (error) {
      console.error("Organization switch failed", error);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-slate-950 text-slate-300">

      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500 font-bold text-white">
            S
          </div>
          <span className="text-lg font-bold tracking-tight text-white">
            SprintFlow
          </span>
        </div>

        <button
          className="lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <X size={20} />
        </button>
      </div>

      <div className="relative border-b border-white/10 p-4">
        <button
          onClick={() => setOrgOpen(!orgOpen)}
          className="flex w-full items-center justify-between rounded-xl bg-white/5 p-3 text-left hover:bg-white/10"
        >
          <div className="min-w-0">
            <p className="text-xs text-slate-400">
              Current organization
            </p>

            <p className="mt-1 truncate text-sm font-semibold text-white">
              {selectedOrganization?.organizationName ||
                "Select organization"}
            </p>
          </div>

          <ChevronDown size={16} />
        </button>

        {orgOpen && (
          <div className="absolute left-4 right-4 top-full z-30 mt-2 max-h-64 overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 p-2 shadow-xl">

            {organizations.map((org) => (
              <button
                key={org.organizationId}
                onClick={() => handleOrganizationChange(org)}
                className={`w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-white/10 ${
                  selectedOrganization?.organizationId === org.organizationId
                    ? "bg-white/10 text-white"
                    : ""
                }`}
              >
                {org.organizationName}
              </button>
            ))}

          </div>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">

        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
          {isSuperAdmin ? "Platform Management" : "Workspace"}
        </p>

        {visibleNavigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-indigo-500 text-white shadow-lg shadow-indigo-950/40"
                    : "hover:bg-white/5 hover:text-white"
                }`
              }
            >
              <Icon size={18} />
              {item.label}
            </NavLink>
          );
        })}

      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-3 px-2">

          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500/20 text-sm font-bold text-indigo-300">
            {(user?.userName || user?.name || "U")
              .charAt(0)
              .toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {user?.userName || user?.name || "User"}
            </p>

            <p className="truncate text-xs text-slate-500">
              {user?.email || ""}
            </p>
          </div>

        </div>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut size={18} />
          Sign out
        </button>
      </div>

    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
        {sidebar}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">

          <button
            aria-label="Close menu"
            className="absolute inset-0 bg-slate-950/60"
            onClick={() => setMobileOpen(false)}
          />

          <div className="relative h-full w-72">
            {sidebar}
          </div>

        </div>
      )}

      <div className="lg:pl-64">

        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7">

          <div className="flex items-center gap-3">

            <button
              className="text-slate-600 lg:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-sm font-semibold text-slate-800">
                {isSuperAdmin ? "Platform Administration" : "Workspace"}
              </p>

              <p className="hidden text-xs text-slate-500 sm:block">
                {selectedOrganization?.organizationName || "SprintFlow"}
              </p>
            </div>

          </div>

          <div className="flex items-center gap-3">

            <button
              onClick={() => navigate("/notifications")}
              className="relative rounded-xl p-2 text-slate-500 hover:bg-slate-100"
            >
              <Bell size={19} />
            </button>

            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {user?.userName || user?.name || "User"}
              </p>

              <p className="text-xs text-slate-500">
                {effectiveRole.replaceAll("_", " ")}
              </p>
            </div>

          </div>

        </header>

        <main className="mx-auto max-w-[1600px] p-4 sm:p-7 lg:p-8">
          <Outlet />
        </main>

      </div>

    </div>
  );
}
