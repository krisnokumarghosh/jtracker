// File: lib/api/document.ts
import type {
  DocumentFilters,
  DocumentPage,
} from "../dataInterfase/document";
import { serverFetch } from "../core/server";

// Server theke document-er ek page anar function (applications-er getApplications-er moto).
// skip = age theke koyta dekhano hoyeche.
export const getDocuments = async (
  filters: DocumentFilters = { search: "", type: "all" },
  skip = 0,
) => {
  const params = new URLSearchParams({ ...filters, skip: String(skip) });

  const data = await serverFetch<DocumentPage>(`/api/docs?${params.toString()}`);

  // Error hole API list-er jaygay { error } pathay
  if (!data.documents) throw new Error("Could not load documents");

  return data;
};
