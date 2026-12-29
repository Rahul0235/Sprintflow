
import { Navigate, Route, Routes, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import OrganizationSelection from "../pages/auth/OrganizationSelection";
import Dashboard from "../pages/dashboard/Dashboard";
import DashboardLayout from "../layouts/DashboardLayout";
import Workspaces from "../pages/workspaces/Workspaces";
import Projects from "../pages/projects/Projects";
import Tasks from "../pages/tasks/Tasks";
import KanbanBoard from "../pages/kanban/KanbanBoard";
import Sprints from "../pages/sprints/Sprints";
import TeamManagement from "../pages/team/TeamManagement";
import Notifications from "../pages/notifications/Notifications";
import ActivityTimeline from "../pages/activity/ActivityTimeline";
import AuditLogs from "../pages/audit/AuditLogs";
import Subscription from "../pages/subscription/Subscription";
import Settings from "../pages/settings/Settings";

const ProtectedRoute = ({ requireOrganization = false }) => {
  const { user, selectedOrganization, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireOrganization && !selectedOrganization) {
    return <Navigate to="/select-organization" replace />;
  }

  return <Outlet />;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Authenticated route */}
      <Route element={<ProtectedRoute />}>
        <Route
          path="/select-organization"
          element={<OrganizationSelection />}
        />
      </Route>

      {/* Authenticated + organization selected */}
      <Route element={<ProtectedRoute requireOrganization />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/workspaces" element={<Workspaces />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/kanban" element={<KanbanBoard />} />
          <Route path="/sprints" element={<Sprints />} />
          <Route path="/team" element={<TeamManagement />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="activity" element={<ActivityTimeline />} />
          <Route path="audit-logs" element={<AuditLogs />} />
          <Route path="subscription" element={<Subscription />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Route>

      {/* Default routes */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default AppRoutes;
