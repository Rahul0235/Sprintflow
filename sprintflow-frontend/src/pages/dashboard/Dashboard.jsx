
import { useEffect, useState } from "react";
import {
  FolderKanban, CheckCircle2, Clock3, Users, ArrowUpRight,
  RefreshCw, AlertCircle
} from "lucide-react";
import { dashboardService } from "../../services/dashboardService";

const StatCard = ({ title, value, subtitle, icon: Icon, iconClass }) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{value ?? "—"}</p>
        <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
      </div>
      <div className={`rounded-xl p-3 ${iconClass}`}><Icon size={21} /></div>
    </div>
  </div>
);

const getArray = (data, keys) => {
  if (Array.isArray(data)) return data;
  for (const key of keys) if (Array.isArray(data?.[key])) return data[key];
  return [];
};

export default function Dashboard() {
  const [data, setData] = useState({
    overview: null, projects: [], sprints: [], workload: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const results = await Promise.allSettled([
        dashboardService.getOverview(),
        dashboardService.getProjects(),
        dashboardService.getSprints(),
        dashboardService.getTeamWorkload(),
      ]);

      const [overview, projects, sprints, workload] = results;
      const failed = results.every(result => result.status === "rejected");
      if (failed) throw new Error("Dashboard data could not be loaded. Please check your connection and try again.");

      setData({
        overview: overview.status === "fulfilled" ? overview.value : null,
        projects: projects.status === "fulfilled" ? getArray(projects.value, ["projects", "content", "items"]) : [],
        sprints: sprints.status === "fulfilled" ? getArray(sprints.value, ["sprints", "content", "items"]) : [],
        workload: workload.status === "fulfilled" ? getArray(workload.value, ["teamWorkload", "members", "content", "items"]) : [],
      });
      if (results.some(result => result.status === "rejected")) {
        setError("Some dashboard sections could not be loaded.");
      }
    } catch (err) {
      setError(err.message || "Unable to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadDashboard(); }, []);

  const overview = data.overview || {};
  const projectCount = overview.totalProjects ?? overview.projectCount ?? data.projects.length;
  const taskCount = overview.totalTasks ?? overview.taskCount ?? "—";
  const completedTasks = overview.completedTasks ?? overview.completedTaskCount ?? "—";
  const teamCount = overview.totalMembers ?? overview.teamMembers ?? data.workload.length;

  if (loading) {
    return <div className="flex min-h-[55vh] items-center justify-center text-slate-500">
      <RefreshCw className="mr-2 animate-spin" size={20} /> Loading dashboard...
    </div>;
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-indigo-600">Workspace overview</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Dashboard</h1>
          <p className="mt-2 text-sm text-slate-500">Track projects, tasks and your team's progress.</p>
        </div>
        <button onClick={loadDashboard} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {error && <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
        <AlertCircle size={18} /> {error}
      </div>}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Projects" value={projectCount} subtitle="Projects in your organization" icon={FolderKanban} iconClass="bg-indigo-50 text-indigo-600" />
        <StatCard title="Total Tasks" value={taskCount} subtitle="Tasks across your projects" icon={CheckCircle2} iconClass="bg-emerald-50 text-emerald-600" />
        <StatCard title="Completed Tasks" value={completedTasks} subtitle="Tasks marked as completed" icon={Clock3} iconClass="bg-amber-50 text-amber-600" />
        <StatCard title="Team Members" value={teamCount} subtitle="Members in your workspace" icon={Users} iconClass="bg-sky-50 text-sky-600" />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="font-bold text-slate-900">Recent Projects</h2>
              <p className="mt-1 text-xs text-slate-500">Your organization's project list</p>
            </div>
            <a href="/projects" className="flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700">View all <ArrowUpRight size={15} /></a>
          </div>
          {data.projects.length ? (
            <div className="divide-y divide-slate-100">
              {data.projects.slice(0, 6).map((project, index) => (
                <div key={project.projectId || project.id || index} className="flex items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">{project.projectName || project.name || "Untitled project"}</p>
                    <p className="mt-1 truncate text-xs text-slate-500">{project.description || "No description"}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                    {(project.status || "ACTIVE").replaceAll("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          ) : <div className="p-10 text-center text-sm text-slate-500">No projects available yet.</div>}
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="font-bold text-slate-900">Sprint Summary</h2>
            <p className="mt-1 text-xs text-slate-500">Current sprint activity</p>
          </div>
          {data.sprints.length ? (
            <div className="divide-y divide-slate-100">
              {data.sprints.slice(0, 5).map((sprint, index) => (
                <div key={sprint.sprintId || sprint.id || index} className="px-5 py-4">
                  <p className="text-sm font-semibold text-slate-800">{sprint.sprintName || sprint.name || "Sprint"}</p>
                  <p className="mt-1 text-xs text-slate-500">{sprint.status || "Not started"}</p>
                </div>
              ))}
            </div>
          ) : <div className="p-10 text-center text-sm text-slate-500">No sprints available yet.</div>}
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-bold text-slate-900">Team Workload</h2>
          <p className="mt-1 text-xs text-slate-500">Task distribution across team members</p>
        </div>
        {data.workload.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr><th className="px-5 py-3 font-semibold">Team member</th><th className="px-5 py-3 font-semibold">Assigned tasks</th><th className="px-5 py-3 font-semibold">Completed</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.workload.map((member, index) => (
                  <tr key={member.userId || member.memberId || index}>
                    <td className="px-5 py-3 font-medium text-slate-800">{member.userName || member.name || member.email || "Team member"}</td>
                    <td className="px-5 py-3 text-slate-600">{member.totalTasks ?? member.assignedTasks ?? "—"}</td>
                    <td className="px-5 py-3 text-slate-600">{member.completedTasks ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <div className="p-8 text-center text-sm text-slate-500">No team workload data available.</div>}
      </section>
    </div>
  );
}
