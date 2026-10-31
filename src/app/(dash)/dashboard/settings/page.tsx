// File: src/app/(dash)/dashboard/settings/page.tsx
import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/core/session";
import { getIntegrationStatus } from "@/lib/db/mcpSettings";
import { ClaudeIntegration } from "@/components/dashboard/ClaudeIntegration";

export const metadata = {
  title: "Settings | JTracker",
  description: "Connect Claude to save job applications automatically",
};

export default async function SettingsPage() {
  // Login check
  const user = await getUserSession();
  if (!user) {
    redirect("/login");
  }

  // Token ache kina, sheet connect kora ache kina
  const status = await getIntegrationStatus(user.id);

  return (
    <div className="px-4 pb-24 pt-6 sm:px-6 sm:pb-10 sm:pt-10 lg:px-8">
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Connect Claude so you can save a job just by sharing its link.
        </p>
      </div>

      <ClaudeIntegration
        initialHasToken={status.hasToken}
        initialSheet={status.sheet}
        serviceAccountEmail={status.serviceAccountEmail}
      />
    </div>
  );
}