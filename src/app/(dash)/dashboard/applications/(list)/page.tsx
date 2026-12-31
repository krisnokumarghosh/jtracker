// File: app/(dashboard)/applications/page.tsx
import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/core/session";
import { getApplications } from "@/lib/api/application";
import { ApplicationsView } from "@/components/dashboard/ApplicationsView";

export const metadata = {
  title: "Applications | JTracker",
  description: "Track and manage all your job applications",
};

export default async function ApplicationsPage() {
  // Login check
  const user = await getUserSession();
  if (!user) {
    redirect("/login");
  }

  // Prothom 15 ta data anbo
  const data = await getApplications(1, 15);

  // md:py-3: panel-er upor ar niche sidebar-er soman line-e thake
  return (
    <div className="px-4 pb-24 pt-6 sm:px-6 md:py-3 lg:px-8">
      <ApplicationsView
        initialApplications={data.applications}
        initialTotal={data.total}
        initialHasMore={data.hasMore}
      />
    </div>
  );
}