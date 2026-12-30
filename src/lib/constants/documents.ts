// File: src/lib/constants/documents.ts
// Docs feature-er shared constant. Eta client component ar server route duitai use kore,
// tai ekhane kono Mongo/blob import thakbe na.

// Vercel Function-e request body-er limit 4.5 MB. Tar niche rakhi jate
// multipart overhead shoho request ta fail na kore.
export const MAX_DOCUMENT_SIZE = 4 * 1024 * 1024; // 4 MB
export const MAX_DOCUMENT_SIZE_LABEL = "4 MB";

// Docs page ek-bar e koyta document ane
export const DOCUMENTS_PAGE_SIZE = 16;

// Ei type gulo-i upload kora jabe. HTML/SVG ba onno script chalate para type
// bad diyechi, karon segulo amader origin theke serve hole XSS hoye jete pare.
export const ALLOWED_DOCUMENT_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "text/plain",
  "text/csv",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
] as const;

export const ALLOWED_DOCUMENT_TYPE_SET = new Set<string>(ALLOWED_DOCUMENT_TYPES);

// File picker-er "accept" attribute. Extension-o diyechi, karon kichu browser
// file-er MIME type khali rakhe.
export const DOCUMENT_ACCEPT =
  ".pdf,.png,.jpg,.jpeg,.webp,.gif,.txt,.csv,.doc,.docx,.xls,.xlsx,.ppt,.pptx";

// Browser-e direct khola safe. Baki shob file download hisebe jabe.
export const INLINE_DOCUMENT_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "text/plain",
  "text/csv",
]);

// File extension theke MIME type. File.type khali thakle eta use hobe.
export const EXTENSION_CONTENT_TYPES: Record<string, string> = {
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".txt": "text/plain",
  ".csv": "text/csv",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".ppt": "application/vnd.ms-powerpoint",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};
