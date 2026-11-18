// File: lib/api/application.ts
import { Applications, GetApplicationResponse } from "../dataInterfase/application";
import { serverFetch } from "../core/server";

// Prothom bar page load er somoy server theke data anar function
export const getApplications = async (page = 1, limit = 15) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  const data = await serverFetch<GetApplicationResponse>(
    `/api/applications?${params.toString()}`,
  );

  return {
    applications: data.applications,
    total: data.total,
    hasMore: data.hasMore,
  };
};

// Details page-er jonno: ekta application er shob data ane.
// Nijer-i /api/applications/[id] ke fetch kore, cookie shoho (jate
// session mila pay) — tai dekhabe shudhu nijer application.
// Ulto ulta kono json ashole "error" peye jabo, tai partially typed rakhlam.
export type GetApplicationResult = { error?: string } & Partial<Applications>;

export const getApplication = async (id: string): Promise<GetApplicationResult> => {
  return serverFetch<GetApplicationResult>(`/api/applications/${id}`);
};