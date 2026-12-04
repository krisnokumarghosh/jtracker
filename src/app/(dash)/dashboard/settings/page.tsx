// File: src/app/(dash)/dashboard/settings/page.tsx
import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/core/session";
import { getIntegrationStatus } from "@/lib/db/mcpSettings";
import { ClaudeIntegration } from "@/components/dashboard/ClaudeIntegration";
import { PageHeader } from "@/components/dashboard/PageHeader";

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

  // Applications page-er moto: ekta panel, upore title bar, height sidebar-er soman
  // (upore niche 0.75rem faka). Jayga na dhorle title-er nicher ongsho ta scroll kore.
  // Phone ar khub choto window-te puro page scroll kore.
  return (
    <div className="px-4 pt-6 pb-24 sm:px-6 md:py-3 lg:px-8">
      <div className="@container flex flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#1C1C1C] md:[@media(min-height:40rem)]:h-[calc(100dvh-1.5rem)]">
        <PageHeader title="Settings" />

        <ClaudeIntegration
          initialHasToken={status.hasToken}
          initialSheet={status.sheet}
          serviceAccountEmail={status.serviceAccountEmail}
        />
      </div>
    </div>
  );
}