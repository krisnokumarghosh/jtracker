// File: app/(dash)/dashboard/applications/loading.tsx
// Next.js auto-wraps the page in <Suspense> and shows this while the
// server component is fetching. No client JS needed.

/* ─── tiny shimmer block helper ──────────────────────────────────── */
function Shimmer({ className }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-white/8 ${className ?? ""}`}
    />
  );
}

/* ─── one skeleton table row ─────────────────────────────────────── */
function SkeletonRow({ wide }: { wide?: boolean }) {
  return (
    <tr className="border-b border-white/5">
      {/* Company & Role — always visible */}
      <td className="px-5 py-4">
        <Shimmer className={`mb-1.5 h-3.5 ${wide ? "w-36" : "w-28"}`} />
        <Shimmer className="h-2.5 w-20" />
      </td>

      {/* Status badge — always visible */}
      <td className="px-4 py-4">
        <Shimmer className="h-5 w-20 rounded-full" />
      </td>

      {/* Type & Nature — sm+ */}
      <td className="hidden px-4 py-4 sm:table-cell">
        <Shimmer className={`h-3 ${wide ? "w-28" : "w-20"}`} />
      </td>

      {/* Location — md+ */}
      <td className="hidden px-4 py-4 md:table-cell">
        <Shimmer className={`h-3 ${wide ? "w-24" : "w-16"}`} />
      </td>

      {/* Salary — lg+ */}
      <td className="hidden px-4 py-4 lg:table-cell">
        <Shimmer className="h-3 w-24" />
      </td>

      {/* Date Applied — always visible */}
      <td className="px-4 py-4">
        <Shimmer className="h-3 w-20" />
      </td>

      {/* Actions — always visible */}
      <td className="px-5 py-4 text-right">
        <div className="flex items-center justify-end gap-1">
          <Shimmer className="h-8 w-8 rounded-lg" />
          <Shimmer className="h-8 w-8 rounded-lg" />
        </div>
      </td>
    </tr>
  );
}

/* ─── row width pattern so widths look natural, not uniform ────────── */
const ROW_WIDTHS = [
  true, false, true, false, false,
  true, false, true, false, false,
  true, false, true, false, false,
];

export default function ApplicationsLoading() {
  return (
    <div className="px-4 pb-24 pt-6 sm:px-6 sm:pb-10 sm:pt-10 lg:px-8">
      {/* Page heading */}
      <div className="mb-6">
        <Shimmer className="h-7 w-44 sm:w-56" />
        <Shimmer className="mt-2 h-3.5 w-64 sm:w-80" />
      </div>

      <div className="space-y-6">
        {/* ── Filter bar ──────────────────────────────────────────── */}
        <div className="rounded-2xl border border-white/10 bg-white/3 p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search input */}
            <Shimmer className="h-9 min-w-55 flex-1 rounded-xl" />

            {/* Filter chips */}
            <div className="flex flex-wrap items-center gap-2.5">
              <Shimmer className="h-9 w-16 rounded-xl" />   {/* Search btn  */}
              <Shimmer className="h-9 w-32 rounded-xl" />   {/* Status      */}
              <Shimmer className="h-9 w-28 rounded-xl" />   {/* Job type    */}
              <Shimmer className="h-9 w-28 rounded-xl" />   {/* Sort        */}
            </div>
          </div>

          {/* Counter strip */}
          <div className="mt-3 border-t border-white/5 pt-2.5">
            <Shimmer className="h-3 w-32" />
          </div>
        </div>

        {/* ── Table ───────────────────────────────────────────────── */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/3">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              {/* Header */}
              <thead>
                <tr className="border-b border-white/10 bg-white/2">
                  <th className="px-5 py-3.5">
                    <Shimmer className="h-2.5 w-24" />
                  </th>
                  <th className="px-4 py-3.5">
                    <Shimmer className="h-2.5 w-12" />
                  </th>
                  <th className="hidden px-4 py-3.5 sm:table-cell">
                    <Shimmer className="h-2.5 w-20" />
                  </th>
                  <th className="hidden px-4 py-3.5 md:table-cell">
                    <Shimmer className="h-2.5 w-16" />
                  </th>
                  <th className="hidden px-4 py-3.5 lg:table-cell">
                    <Shimmer className="h-2.5 w-12" />
                  </th>
                  <th className="px-4 py-3.5">
                    <Shimmer className="h-2.5 w-20" />
                  </th>
                  <th className="px-5 py-3.5 text-right">
                    <Shimmer className="ml-auto h-2.5 w-14" />
                  </th>
                </tr>
              </thead>

              {/* Skeleton rows */}
              <tbody>
                {ROW_WIDTHS.map((wide, i) => (
                  <SkeletonRow key={i} wide={wide} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
