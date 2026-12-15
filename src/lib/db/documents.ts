// File: src/lib/db/documents.ts
// Docs feature-er MongoDB layer. Blob store-er asol file ar tar metadata
// alada thake: file thake Vercel Blob-e (private), metadata thake ekhane.
import { createHash, randomUUID } from "crypto";
import path from "path";
import { ObjectId, type WithId } from "mongodb";
import { db } from "@/lib/db/mongodb";
import type { DocumentItem } from "@/lib/dataInterfase/document";
import {
  ALLOWED_DOCUMENT_TYPE_SET,
  EXTENSION_CONTENT_TYPES,
} from "@/lib/constants/documents";

export type DocumentRecord = {
  _id: ObjectId;
  userId: string;
  pathname: string; // Blob store-er pathname, client-e kokhono jay na
  fileName: string; // User je nam diye upload koreche
  contentType: string;
  size: number;
  uploadedAt: Date;
};

const documents = db.collection<DocumentRecord>("documents");

/* ------------------------------------------------------------------ */
/* Pathname & type helpers                                             */
/* ------------------------------------------------------------------ */

// Blob-er folder-e raw userId rakhi na. Hash korle path theke user ke
// chinhoy identifying info leak hoy na.
function userDocumentFolder(userId: string) {
  return createHash("sha256").update(userId).digest("hex");
}

// Header ar UI duitai safely dekhabe. Path-e original nam kokhono jay na,
// tai path traversal niye chinta nei.
export function sanitizeFileName(name: string) {
  const clean = name
    .replace(/[\u0000-\u001f\u007f]/g, " ") // newline/control char
    .replace(/[\\/]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);

  return clean || "document";
}

// Protita upload-er unique pathname. User id hash + UUID, tar sathe
// original file-er extension (whitelisted hole).
export function buildDocumentPathname(userId: string, fileName: string) {
  const ext = path.extname(fileName).toLowerCase();
  const safeExt = /^\.[a-z0-9]{1,10}$/.test(ext) ? ext : "";

  return `docs/${userDocumentFolder(userId)}/${randomUUID()}${safeExt}`;
}

// Browser ja MIME pathay seta allowed na hole extension theke try kori.
// Duita-i fail korle upload reject hobe.
export function resolveContentType(fileName: string, mimeType: string) {
  const declared = mimeType.trim().toLowerCase();
  if (declared && ALLOWED_DOCUMENT_TYPE_SET.has(declared)) return declared;

  const fromExtension = EXTENSION_CONTENT_TYPES[path.extname(fileName).toLowerCase()];
  return fromExtension ?? null;
}

/* ------------------------------------------------------------------ */
/* DB operations                                                       */
/* ------------------------------------------------------------------ */

function toDocumentItem(doc: DocumentRecord): DocumentItem {
  return {
    id: doc._id.toString(),
    fileName: doc.fileName,
    contentType: doc.contentType,
    size: doc.size,
    uploadedAt: new Date(doc.uploadedAt).toISOString(),
  };
}

// Page load-e shudhu nijer document ashe. Notun ta prothome.
export async function listDocuments(userId: string) {
  const list = await documents
    .find({ userId })
    .sort({ uploadedAt: -1, _id: -1 })
    .limit(500)
    .toArray();

  return list.map(toDocumentItem);
}

// _id ar userId duitai mile gele tobei document pawa jabe. Onner document-er
// id guess korleo kichu pabe na.
export async function findOwnedDocument(
  userId: string,
  id: string,
): Promise<WithId<DocumentRecord> | null> {
  if (!ObjectId.isValid(id)) return null;

  return documents.findOne({ _id: new ObjectId(id), userId });
}

// Blob upload shesh hole metadata save kori. Pathname server-i banay,
// client theke ashe na.
export async function saveDocument(
  userId: string,
  file: {
    pathname: string;
    fileName: string;
    contentType: string;
    size: number;
  },
) {
  const record: DocumentRecord = {
    _id: new ObjectId(),
    userId,
    pathname: file.pathname,
    fileName: sanitizeFileName(file.fileName),
    contentType: file.contentType,
    size: file.size,
    uploadedAt: new Date(),
  };

  await documents.insertOne(record);
  return toDocumentItem(record);
}

// Ownership check shoho delete. DB record ta caller delete korbe,
// karon blob delete fail korle record ta rakha dorkar.
export async function deleteDocumentRecord(userId: string, id: string) {
  if (!ObjectId.isValid(id)) return false;

  const result = await documents.deleteOne({ _id: new ObjectId(id), userId });
  return result.deletedCount === 1;
}
