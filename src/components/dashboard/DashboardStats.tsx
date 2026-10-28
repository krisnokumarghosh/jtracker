import { ApplicationStats } from "@/lib/utils/ApplicationStats";

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/3 p-5">
      <p className="text-sm text-zinc-400">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-white">{value}</p>
    </div>
  );
}

export function DashboardStats({ stats }: { stats: ApplicationStats }) {
  return (
    <div className="mb-6">
      <h1 className="text-xl sm:text-2xl font-bold  text-white">Dashboard</h1>
      <p className="mt-1 text-sm text-zinc-400">An overview of your job search.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard label="Total Applications" value={String(stats.total)} />
        <StatCard label="Interviews" value={String(stats.interviewCount)} />
        <StatCard label="Interviews Completed" value={String(stats.interviewCompletedCount)} />
        <StatCard label="Response Rate" value={`${stats.responseRate}%`} />
        <StatCard label="Rejection Rate" value={`${stats.rejectionRate}%`} />
      </div>
    </div>
  );
}