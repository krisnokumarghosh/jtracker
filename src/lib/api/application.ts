// File: lib/api/application.ts
import { serverFetch } from "../core/server";
import { GetApplicationResponse } from "../dataInterfase/application";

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