// File: app/(dash)/dashboard/applications/loading.tsx
// Next.js auto-wraps the page in <Suspense> and shows this while the
// server component is fetching. No client JS needed.
// Layout ta ApplicationsView-er sathe mile (same panel, same @container
// breakpoint), tai data ashle page lafay na.

import { ApplicationRowSkeleton } from "@/components/dashboard/ApplicationRowSkeleton";
import { PageHeaderSkeleton } from "@/components/dashboard/PageHeader";

// ApplicationsView-er PAGE_SIZE-er soman
const ROW_COUNT = 15;

export default function ApplicationsLoading() {
  return (
    <div
      className="animate-pulse px-4 pt-6 pb-24 sm:px-6 md:py-3 lg:px-8"
      aria-busy="true"
      aria-label="Loading applications"
    >
      <div className="@container flex flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#1C1C1C] md:[@media(min-height:40rem)]:h-[calc(100dvh-1.5rem)]">
        {/* Title bar */}
        <PageHeaderSkeleton>
          <div className="h-11 w-full rounded-full border border-white/8 bg-white/4 @2xl:w-72 @3xl:w-80" />
        </PageHeaderSkeleton>

        {/* Filter strip */}
        <div className="grid shrink-0 grid-cols-2 gap-2 border-y border-white/6 px-4 py-3 sm:px-6 @xl:grid-cols-4 @4xl:flex">
          {["@4xl:w-46", "@4xl:w-36", "@4xl:w-36", "@4xl:ml-auto @4xl:w-25"].map((width, i) => (
            <div
              key={i}
              className={`h-11 rounded-full border border-white/8 bg-white/4 @4xl:h-9 ${width}`}
            />
          ))}
        </div>

        {/* List: panel-er theke boro hole niche kete jay, scroll lage na */}
        <div className="min-h-0 flex-1 overflow-hidden">
          <table className="w-full border-collapse">
            <thead className="hidden border-b border-white/6 @xl:table-header-group">
              <tr>
                <th colSpan={7} className="py-3 pl-4 sm:pl-6">
                  <div className="flex h-5 items-center">
                    <div className="h-3 w-16 rounded-full bg-white/5" />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6">
              {Array.from({ length: ROW_COUNT }, (_, i) => (
                <ApplicationRowSkeleton key={i} index={i} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
