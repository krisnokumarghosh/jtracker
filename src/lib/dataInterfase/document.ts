// File: src/lib/dataInterfase/document.ts
// Client-e pathano document-er public shape. Blob URL/pathname kokhono
// browser-e jabe na, tai segulo ei type-e nai.

export interface DocumentItem {
  id: string;
  fileName: string;
  contentType: string;
  size: number;
  uploadedAt: string; // ISO string
}

// Filter tab gulo
export type DocumentTypeFilter = "all" | "pdf" | "image" | "other";

export type DocumentFilters = {
  search: string;
  type: DocumentTypeFilter;
};

// Database theke ek-bar e ja ashe
export interface DocumentPage {
  documents: DocumentItem[]; // ei page-er document (max 16 ta)
  total: number; // search + filter e mot koyta mile
  counts: Record<DocumentTypeFilter, number>; // tab-er pashe je shonkha
}

export interface UploadDocumentResponse {
  document?: DocumentItem;
  error?: string;
}
