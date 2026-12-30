// File: src/app/(dash)/dashboard/docs/loading.tsx
// Docs page-er skeleton. Panel ar grid er size asol page-er sathe mile,
// tai data ashle layout lafay na.
import { PageHeaderSkeleton } from "@/components/dashboard/PageHeader";

export default function DocsLoading() {
  return (
    <div
      className="animate-pulse px-4 pt-6 pb-24 sm:px-6 md:py-3 lg:px-8"
      aria-busy="true"
      aria-label="Loading documents"
    >
      <div className="@container flex flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#1C1C1C] md:[@media(min-height:40rem)]:h-[calc(100dvh-1.5rem)]">
        <PageHeaderSkeleton />

        <div className="border-t border-white/6 px-4 py-3 sm:px-6">
          <div className="h-11 w-full rounded-full bg-white/8 @lg:w-80" />
        </div>

        <div className="grid gap-3 px-4 pt-4 pb-6 sm:px-6 @lg:grid-cols-2 @3xl:grid-cols-3 @5xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="h-[4.625rem] rounded-3xl border border-white/8 bg-white/4 @lg:h-48"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
