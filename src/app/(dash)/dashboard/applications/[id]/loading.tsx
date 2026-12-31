// File: app/(dash)/dashboard/applications/[id]/loading.tsx
// Route-level loading boundary for the application details page.
// Without this file, client-side navigation from /applications falls back to
// the parent segment's loading.tsx (the applications list skeleton), then
// switches again to the details skeleton while the dynamic chunk loads.
// Keeping the padding identical to page.tsx makes the handoff seamless.

import { ApplicationDetailsSkeleton } from "@/components/dashboard/ApplicationDetailsSkeleton";

export default function ApplicationDetailsLoading() {
  return (
    <div className="px-4 pb-24 pt-6 sm:px-6 sm:pt-8 md:pb-10 lg:px-8">
      <ApplicationDetailsSkeleton />
    </div>
  );
}
