import { serverFetch } from "../core/server";
import { GetApplicationResponse } from "../dataInterfase/application";

export const getApplications = async () => {
  const data = await serverFetch<GetApplicationResponse>("/api/applications");
  return data.applications;
};
