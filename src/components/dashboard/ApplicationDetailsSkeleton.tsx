// Loading-er somoy dekhano grey placeholder. Alada file-e rakhlam jate
// boro ApplicationDetails file ta eta-r sathe shuru-te load na hoy.
// Layout ta ApplicationDetails-er sathe mile, tai data ashle page lafay na.

const panelClass = "rounded-[28px] border border-white/10 bg-[#1C1C1C]";

export function ApplicationDetailsSkeleton() {
  return (
    <div className="animate-pulse space-y-5" aria-busy="true" aria-label="Loading application details">
      {/* Back link */}
      <div className="flex h-5 items-center">
        <div className="h-3.5 w-36 rounded-full bg-white/10" />
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
        {/* Main panel */}
        <div className={`min-w-0 lg:col-span-2 ${panelClass}`}>
          {/* Header */}
          <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-5 sm:px-8 sm:pt-8">
            <div className="min-w-0">
              <div className="flex h-9 items-center gap-3 sm:h-10">
                <div className="h-6 w-32 rounded-full bg-white/10 sm:w-44" />
                <div className="h-5 w-20 rounded-full bg-white/6" />
              </div>
              <div className="mt-1 flex h-5 items-center">
                <div className="h-3.5 w-32 rounded-full bg-white/6" />
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              <div className="h-10 w-10 rounded-full bg-white/6" />
              <div className="h-10 w-10 rounded-full bg-white/6" />
            </div>
          </div>

          {/* Tabs */}
          <div className="px-5 sm:px-8">
            <div className="h-9.5 rounded-full bg-white/6 p-1">
              <div className="h-full w-1/5 rounded-full bg-white/20" />
            </div>
          </div>

          {/* Fields */}
          <div className="px-5 py-7 sm:min-h-118 sm:px-8">
            <div className="flex h-6 items-center">
              <div className="h-4 w-28 rounded-full bg-white/10" />
            </div>
            <div className="mt-0.5 flex h-5 items-center">
              <div className="h-3 w-56 max-w-full rounded-full bg-white/6" />
            </div>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} className={i === 2 ? "sm:col-span-2" : ""}>
                  <div className="mb-3 ml-4 flex h-5 items-center">
                    <div className="h-3 w-20 rounded-full bg-white/6" />
                  </div>
                  <div className="h-11 rounded-full border border-white/8 bg-white/4" />
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between gap-4 border-t border-white/10 px-5 py-4 sm:px-8">
            <div className="hidden h-3 w-24 rounded-full bg-white/6 sm:block" />
            <div className="flex flex-1 items-center justify-end gap-2.5 sm:flex-initial">
              <div className="h-10.5 w-20 rounded-full bg-white/4" />
              <div className="h-10.5 flex-1 rounded-full bg-white/15 sm:w-36 sm:flex-initial" />
            </div>
          </div>
        </div>

        {/* Overview */}
        <div className={`min-w-0 p-5 sm:p-6 ${panelClass}`}>
          <div className="flex h-6 items-center">
            <div className="h-4 w-24 rounded-full bg-white/10" />
          </div>
          <div className="mt-2 divide-y divide-white/6">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="flex justify-between gap-4 py-3 last:pb-0">
                <div className="flex h-5 items-center">
                  <div className="h-3 w-16 rounded-full bg-white/6" />
                </div>
                <div className="flex h-5 items-center">
                  <div className="h-3 w-24 rounded-full bg-white/10" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
