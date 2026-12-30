// File: src/app/(dash)/dashboard/docs/page.tsx
import { redirect } from "next/navigation";
import { DocsView } from "@/components/dashboard/DocsView";
import { getUserSession } from "@/lib/core/session";
import { getDocuments } from "@/lib/api/document";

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

  // Prothom 16 ta document. Baki gulo "Load more", search ar filter e ashe.
  // Shudhu ei user-er document. Blob URL client-e jay na.
  const firstPage = await getDocuments();

  // Phone-e puro page scroll kore (panel-er bhitore alada scroll nei), tai smooth lage.
  // Boro screen-e panel-er height fixed, shudhu card gulo scroll kore.
  return (
    <div className="px-4 pt-6 pb-24 sm:px-6 md:py-3 lg:px-8">
      <div className="@container flex flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#1C1C1C] md:[@media(min-height:40rem)]:h-[calc(100dvh-1.5rem)]">
        <DocsView initialPage={firstPage} />
      </div>
    </div>
  );
}
