import type { ReactNode } from "react";
import { ApplicationStats } from "@/lib/utils/ApplicationStats";
import { PageHeader } from "./PageHeader";

// Panch ta alada card na, ekta panel-e hairline diye bhag kora. Page-er title-o ei panel-er upore.
// Total choto jaygay puro ekta row ney, tai baki char ta shoman bhabe boshe.
export function DashboardStats({ title, stats }: { title: ReactNode; stats: ApplicationStats }) {
  const items = [
    { label: "Total applications", value: stats.total },
    { label: "Interviews", value: stats.interviewCount },
    { label: "Interviews completed", value: stats.interviewCompletedCount },
    { label: "Response rate", value: `${stats.responseRate}%` },
    { label: "Rejection rate", value: `${stats.rejectionRate}%` },
  ];

  return (
    <div className="@container overflow-hidden rounded-[28px] border border-white/10 bg-[#1C1C1C]">
      <PageHeader title={title} />

      {/* Prothom row-er border-t ta title bar-er nicher hairline */}
      <dl className="grid grid-cols-2 @2xl:grid-cols-4 @4xl:grid-cols-5">
        {items.map(({ label, value }) => (
          <div
            key={label}
            className="flex flex-col justify-between gap-1 border-t border-white/6 py-4 pr-2 pl-4 first:col-span-full sm:pl-6 @4xl:first:col-span-1"
          >
            <dt className="text-[13px] text-zinc-500">{label}</dt>
            <dd className="text-[28px] leading-9 font-semibold tracking-tight text-white">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
