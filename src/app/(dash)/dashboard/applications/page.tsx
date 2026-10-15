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

  return (
    <div className="px-4 pb-24 pt-6 sm:px-6 sm:pb-10 sm:pt-10 lg:px-8">
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
          All Applications
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Manage, sort, and track all your submitted job applications.
        </p>
      </div>

      <ApplicationsView
        initialApplications={data.applications}
        initialTotal={data.total}
        initialHasMore={data.hasMore}
      />
    </div>
  );
}