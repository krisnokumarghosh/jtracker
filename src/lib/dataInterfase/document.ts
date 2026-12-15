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

export interface GetDocumentsResponse {
  documents: DocumentItem[];
}

export interface UploadDocumentResponse {
  document?: DocumentItem;
  error?: string;
}
