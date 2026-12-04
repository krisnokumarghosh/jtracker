// app/(dash)/dashboard/applications/[id]/page.tsx
// Ekta application-er details page (Server Component).
// Kaj: login check -> data ana -> UI component-e data pathano.

import { notFound, redirect } from "next/navigation";
import { getUserSession } from "@/lib/core/session";
import { getApplication } from "@/lib/api/application";
import { Applications } from "@/lib/dataInterfase/application";
import ApplicationDetailsClient from "@/components/dashboard/ApplicationDetailsClient";

type Props = { params: Promise<{ id: string }> };

// Browser tab-e company-r nam dekhay. Page-o same fetch kore, Next duita-ke
// ekta request-e mile dey, tai extra kono request jay na.
export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const app = await getApplication(id);

  return {
    title: `${app?.companyName || "Application"} | JTracker`,
    description: "View and edit your saved job application",
  };
}

export default async function ApplicationDetailsPage({ params }: Props) {
  const user = await getUserSession();
  if (!user) redirect("/login");

  const { id } = await params;
  const app = await getApplication(id);

  if (!app || app.error || !app._id) notFound();

  // pb-24: mobile-e niche bottom bar ache, tai beshi jayga
  return (
    <div className="px-4 pb-24 pt-6 sm:px-6 sm:pb-10 sm:pt-8 lg:px-8">
      <ApplicationDetailsClient app={app as Applications} />
    </div>
  );
}