import React from "react";

/* ------------------------------------------------------------------ */
/* Dashboard Home — Loading skeleton                                   */
/* Uses Tailwind animate-pulse only. No external CSS.                 */
/* Mirrors the real page layout 1-to-1 so there's zero layout shift.  */
/* ------------------------------------------------------------------ */

/** A single shimmering bone — round corners configurable via className */
function Bone({
  className = "",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-white/[0.07] ${className}`}
      style={style}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Stats section  (5 cards matching DashboardStats)                   */
/* ------------------------------------------------------------------ */

function StatsSkeleton() {
  return (
    <div className="mb-6">
      {/* page title + subtitle */}
      <Bone className="h-7 w-36 rounded-xl" />
      <Bone className="mt-2 h-4 w-52" />

      {/* 5 stat cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
          >
            {/* label */}
            <Bone className="h-3.5 w-28" />
            {/* value */}
            <Bone className="mt-3 h-8 w-14 rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Weekly chart card  (matches WeeklyApplicationsChart)              */
/* ------------------------------------------------------------------ */

function ChartSkeleton() {
  // Varied heights give the illusion of a real area chart
  const barHeights = [35, 55, 42, 70, 50, 80, 38, 63];

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      {/* card header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-2">
          <Bone className="h-5 w-44 rounded-xl" />
          <Bone className="h-3.5 w-64" />
        </div>
        <Bone className="h-4 w-14 shrink-0" />
      </div>

      {/* fake area-chart bars */}
      <div className="mt-6 px-2">
        <div className="flex items-end gap-1.5 pb-5">
          {barHeights.map((h, i) => (
            <Bone
              key={i}
              className="flex-1 rounded-sm"
              style={{ height: `${h}px` }}
            />
          ))}
        </div>
        {/* x-axis label row */}
        <div className="flex justify-around">
          {Array.from({ length: 8 }).map((_, i) => (
            <Bone key={i} className="h-2.5 w-8" />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Calendar card  (matches ApplicationCalendar)                      */
/* ------------------------------------------------------------------ */

function CalendarSkeleton() {
  const COLS = 7;
  const ROWS = 6;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      {/* card title + subtitle */}
      <Bone className="h-5 w-40 rounded-xl" />
      <Bone className="mt-1.5 h-3 w-52" />

      {/* month navigation row */}
      <div className="mt-4 flex items-center justify-between">
        <Bone className="h-7 w-7 rounded-lg" />
        <div className="flex flex-col items-center gap-1.5">
          <Bone className="h-4 w-28" />
          <Bone className="h-3 w-20" />
        </div>
        <Bone className="h-7 w-7 rounded-lg" />
      </div>

      {/* day-of-week header */}
      <div className="mt-3 mb-1.5 grid grid-cols-7 gap-1">
        {Array.from({ length: COLS }).map((_, i) => (
          <Bone key={i} className="mx-auto h-2.5 w-7" />
        ))}
      </div>

      {/* 6 × 7 date grid */}
      <div className="grid grid-rows-6 gap-1">
        {Array.from({ length: ROWS }).map((_, ri) => (
          <div key={ri} className="grid grid-cols-7 gap-1">
            {Array.from({ length: COLS }).map((_, ci) => (
              <Bone key={ci} className="h-10 rounded-md" />
            ))}
          </div>
        ))}
      </div>

      {/* legend row */}
      <div className="mt-3 flex items-center justify-end gap-2">
        <Bone className="h-2.5 w-6" />
        <Bone className="h-2.5 w-16 rounded-full" />
        <Bone className="h-2.5 w-7" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Default export — Next.js loading.tsx convention                    */
/* ------------------------------------------------------------------ */

export default function DashHomeLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading dashboard"
      className="px-4 pb-24 pt-6 sm:px-6 sm:pb-10 sm:pt-10 lg:px-8"
    >
      <StatsSkeleton />

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ChartSkeleton />
        </div>
        <div className="mb-5 lg:col-span-2 md:mb-0">
          <CalendarSkeleton />
        </div>
      </div>
    </div>
  );
}
