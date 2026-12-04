// Next.js page-er data ashar age eta dekhay. Layout ta asol page-er sathe
// mile (same panel, same @container breakpoint), tai data ashle page lafay na.

import { PageHeaderSkeleton } from "@/components/dashboard/PageHeader";

const panelClass = "rounded-[28px] border border-white/10 bg-[#1C1C1C]";

// tone alada prop, karon className-e ar ekta bg dile bg-white/8-i jite jay
function Bar({ className, tone = "bg-white/8" }: { className: string; tone?: string }) {
  return <div className={`rounded-full ${tone} ${className}`} />;
}

// Panel-er title. hint dile nicher line-ta-o
function HeadingSkeleton({ title, hint }: { title: string; hint?: string }) {
  return (
    <div>
      <div className="flex h-6 items-center">
        <Bar className={`h-4 ${title}`} />
      </div>
      {hint && (
        <div className="mt-0.5 flex h-5 items-center">
          <Bar tone="bg-white/5" className={`h-3 ${hint}`} />
        </div>
      )}
    </div>
  );
}

function StatsSkeleton() {
  return (
    <div className={`@container overflow-hidden ${panelClass}`}>
      <PageHeaderSkeleton />

      <div className="grid grid-cols-2 @2xl:grid-cols-4 @4xl:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => (
          <div
            key={i}
            className="flex flex-col gap-1 border-t border-white/6 py-4 pr-2 pl-4 first:col-span-full sm:pl-6 @4xl:first:col-span-1"
          >
            <div className="flex h-5 items-center">
              <Bar tone="bg-white/5" className="h-3 w-24" />
            </div>
            <div className="flex h-9 items-center">
              <Bar className="h-6 w-12" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ChartSkeleton({ className }: { className: string }) {
  return (
    <div className={`@container flex flex-col p-5 sm:p-6 ${panelClass} ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <HeadingSkeleton title="w-36" hint="w-48" />
        <Bar tone="bg-white/5" className="h-10 w-full @md:h-9 @md:w-60" />
      </div>
      {/* Chart-er gridline gulo */}
      <div className="mt-5 flex min-h-56 flex-1 flex-col justify-between pt-3 pb-7 pl-8">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-px bg-white/5" />
        ))}
      </div>
    </div>
  );
}

function CalendarSkeleton({ className }: { className: string }) {
  return (
    <div className={`flex flex-col p-5 sm:p-6 ${panelClass} ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <HeadingSkeleton title="w-32" hint="w-24" />
        <div className="flex gap-1.5">
          <Bar className="h-9 w-9" />
          <Bar className="h-9 w-9" />
        </div>
      </div>

      <div className="mt-5 grid flex-1 grid-cols-7 content-between justify-items-center gap-y-1.5 @4xl:gap-y-1">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="flex h-5 items-center pb-1">
            <Bar tone="bg-white/5" className="h-2.5 w-6" />
          </div>
        ))}
        {Array.from({ length: 42 }, (_, i) => (
          <Bar key={i} tone="bg-white/3" className="aspect-square w-full max-w-10 @4xl:max-w-8" />
        ))}
      </div>

      <div className="mt-4 flex h-4 items-center justify-end">
        <Bar tone="bg-white/5" className="h-2.5 w-28" />
      </div>
    </div>
  );
}

// Upcoming ar Needs follow-up
function ListSkeleton({ className }: { className: string }) {
  return (
    <div className={`flex flex-col p-5 sm:p-6 ${panelClass} ${className}`}>
      <HeadingSkeleton title="w-32" />
      <div className="mt-3 -mb-2">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex h-13 items-center justify-between gap-4">
            <div>
              <div className="flex h-5 items-center">
                <Bar className={`h-3.5 ${i % 2 ? "w-24" : "w-32"}`} />
              </div>
              <div className="flex h-5 items-center">
                <Bar tone="bg-white/5" className={`h-3 ${i % 2 ? "w-36" : "w-28"}`} />
              </div>
            </div>
            <Bar tone="bg-white/5" className="h-3 w-14" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ProgressSkeleton() {
  return (
    <div className={`flex flex-col p-5 sm:p-6 ${panelClass}`}>
      <HeadingSkeleton title="w-20" />
      <div className="mt-5 flex max-h-64 flex-1 flex-col justify-between gap-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i}>
            <div className="flex h-5 items-center justify-between">
              <Bar tone="bg-white/5" className={`h-3 ${i % 2 ? "w-20" : "w-32"}`} />
              <Bar className="h-3 w-5" />
            </div>
            <Bar tone="bg-white/6" className="mt-2 h-1.5 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DashHomeLoading() {
  return (
    <div
      className="@container animate-pulse px-4 pt-6 pb-24 sm:px-6 md:py-3 lg:px-8"
      aria-busy="true"
      aria-label="Loading dashboard"
    >
      <div className="flex flex-col gap-4 md:min-h-[calc(100dvh-1.5rem)]">
        <StatsSkeleton />

        <div className="grid flex-1 grid-cols-1 gap-4 @2xl:grid-cols-2 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_20rem] @min-[69rem]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_22rem]">
          <ChartSkeleton className="@2xl:col-span-2" />
          <CalendarSkeleton className="@max-4xl:order-1" />
          <ProgressSkeleton />
          <ListSkeleton className="@4xl:min-h-72" />
          <ListSkeleton className="@max-2xl:-order-1 @2xl:@max-4xl:order-1 @4xl:min-h-72" />
        </div>
      </div>
    </div>
  );
}
