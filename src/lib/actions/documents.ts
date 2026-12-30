"use server";

import { getDocuments } from "../api/document";
import { serverMutation } from "../core/server";
import type { DocumentFilters } from "../dataInterfase/document";

// Search, tab ar Load more-e client component eta call kore.
export const getDocumentsAction = async (
  filters: DocumentFilters,
  skip = 0,
) => {
  return getDocuments(filters, skip);
};

export const deleteDocumentAction = async (id: string) => {
  return serverMutation<{ success?: boolean; error?: string }>(
    `/api/docs/${encodeURIComponent(id)}`,
    undefined,
    "DELETE",
  );
};
