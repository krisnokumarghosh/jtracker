// File: src/app/(dash)/dashboard/docs/loading.tsx
// Docs page-er skeleton. Panel ar grid er size asol page-er sathe mile,
// tai data ashle layout lafay na.
import { PageHeaderSkeleton } from "@/components/dashboard/PageHeader";

export default function DocsLoading() {
  return (
    <div
      className="flex h-dvh animate-pulse flex-col px-4 pt-6 pb-[calc(4.75rem+env(safe-area-inset-bottom))] sm:px-6 md:block md:h-auto md:py-3 lg:px-8"
      aria-busy="true"
      aria-label="Loading documents"
    >
      <div className="@container flex min-h-0 flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#1C1C1C] max-md:flex-1 md:[@media(min-height:40rem)]:h-[calc(100dvh-1.5rem)]">
        <PageHeaderSkeleton />

        <div className="flex gap-2 border-t border-white/6 px-4 py-3 sm:px-6">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-8 w-20 rounded-full bg-white/8" />
          ))}
        </div>

        <div className="grid gap-3 px-4 pt-4 pb-6 sm:grid-cols-2 sm:px-6 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-32 rounded-3xl border border-white/8 bg-white/4"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
