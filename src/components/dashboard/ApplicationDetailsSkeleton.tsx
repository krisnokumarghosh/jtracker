// Loading-er somoy dekhano grey placeholder. Alada file-e rakhlam jate
// boro ApplicationDetails file ta eta-r sathe shuru-te load na hoy.

const cardClass = "rounded-2xl border border-white/10 bg-white/3";

export function ApplicationDetailsSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true" aria-label="Loading application details">
      {/* Nav row */}
      <div className="flex items-center justify-between">
        <div className="h-4 w-32 rounded bg-white/10" />
        <div className="flex gap-2">
          <div className="h-8 w-24 rounded-lg bg-white/10" />
          <div className="h-8 w-20 rounded-lg bg-white/10" />
        </div>
      </div>

      {/* Hero card */}
      <div className={`${cardClass} p-5 sm:p-6`}>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 shrink-0 rounded-2xl bg-white/10 sm:h-14 sm:w-14" />
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <div className="h-6 w-44 rounded bg-white/10" />
                <div className="h-5 w-20 rounded-full bg-white/5" />
              </div>
              <div className="h-4 w-32 rounded bg-white/5" />
            </div>
          </div>
          <div className="hidden h-9 w-32 rounded-xl bg-white/5 sm:block" />
        </div>
      </div>

      {/* Form card + sidebar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className={`lg:col-span-2 ${cardClass} p-4 sm:p-6`}>
          <div className="flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <div className="h-5 w-44 rounded bg-white/10" />
              <div className="h-3 w-56 rounded bg-white/5" />
            </div>
            <div className="flex gap-1 rounded-xl border border-white/10 bg-white/5 p-1 sm:w-72">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className={`h-6 flex-1 rounded-lg ${i === 0 ? "bg-white/25" : "bg-white/10"}`} />
              ))}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {Array.from({ length: 7 }).map((_, i) => (
              <div
                key={i}
                className={`h-14 rounded-xl border border-white/10 bg-white/5 ${i === 2 ? "sm:col-span-2" : ""}`}
              />
            ))}
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
            <div className="h-3 w-24 rounded bg-white/5" />
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-20 rounded-xl bg-white/5" />
              <div className="h-8 w-28 rounded-xl bg-white/15" />
            </div>
          </div>
        </div>

        <div className={`${cardClass} p-5`}>
          <div className="h-5 w-40 rounded bg-white/10" />
          <div className="mt-1.5 h-3 w-32 rounded bg-white/5" />
          <div className="mt-5 space-y-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex justify-between">
                <div className="h-3 w-14 rounded bg-white/5" />
                <div className="h-3 w-20 rounded bg-white/10" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
