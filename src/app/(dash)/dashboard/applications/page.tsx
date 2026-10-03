import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/core/session";
import { getApplications } from "@/lib/api/application";
import { ApplicationsView } from "@/components/dashboard/ApplicationsView";

export const metadata = {
  title: "Applications | JTracker",
  description: "Track and manage all your job applications",
};

export default async function ApplicationsPage() {
  const user = await getUserSession();
  if (!user) redirect("/login");

  const applications = await getApplications();

  return (
    <div className="px-4 pb-24 pt-6 sm:px-6 sm:pb-10 sm:pt-10 lg:px-8">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
          All Applications
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Manage, sort, and track all your submitted job applications.
        </p>
      </div>

      {/* Applications Table & Controls */}
      <ApplicationsView initialApplications={applications} />
    </div>
  );
}
