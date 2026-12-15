// File: src/app/(dash)/dashboard/docs/page.tsx
import { redirect } from "next/navigation";
import { DocsView } from "@/components/dashboard/DocsView";
import { getUserSession } from "@/lib/core/session";
import { listDocuments } from "@/lib/db/documents";

export const metadata = {
  title: "Docs | JTracker",
  description: "Store and read your important documents securely",
};

export default async function DocsPage() {
  // Login check. Session na thakle login page-e pathai.
  const user = await getUserSession();
  if (!user) {
    redirect("/login");
  }

  // Shudhu ei user-er document. Blob URL client-e jay na.
  const documents = await listDocuments(user.id);

  // Phone-e outer card-er shape ar margin ager motoi thake, shudhu height ta
  // screen-er available jayga bhore (bottom nav-er upore porjonto).
  return (
    <div className="flex h-dvh flex-col px-4 pt-6 pb-[calc(4.75rem+env(safe-area-inset-bottom))] sm:px-6 md:block md:h-auto md:py-3 lg:px-8">
      <div className="@container flex min-h-0 flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#1C1C1C] max-md:flex-1 md:[@media(min-height:40rem)]:h-[calc(100dvh-1.5rem)]">
        <DocsView initialDocuments={documents} />
      </div>
    </div>
  );
}
