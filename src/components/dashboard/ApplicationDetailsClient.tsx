"use client";

// Eta Client Component keno? Karon `ssr: false` shudhu Client Component-er
// vitore likha jay, Server Component (page.tsx)-e jay na.
// Server page ei file ta import kore, ApplicationDetails shorashori na.

import dynamic from "next/dynamic";
import type { Applications } from "@/lib/dataInterfase/application";
import { ApplicationDetailsSkeleton } from "./ApplicationDetailsSkeleton";

const ApplicationDetails = dynamic(
  () => import("./ApplicationDetails").then((mod) => mod.ApplicationDetails),
  {
    ssr: false, // server-e render hobe na, shudhu browser-e
    loading: () => <ApplicationDetailsSkeleton />,
  },
);

export default function ApplicationDetailsClient({ app }: { app: Applications }) {
  return <ApplicationDetails app={app} />;
}