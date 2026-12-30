// File: src/app/api/docs/route.ts
// GET  /api/docs?search=cv&type=pdf&skip=16 -> nijer document-er ek page
// POST /api/docs  -> multipart/form-data ("file") upload
import { del, put } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import { getUserSession } from "@/lib/core/session";
import { blobAuth } from "@/lib/blob";
import { MAX_DOCUMENT_SIZE } from "@/lib/constants/documents";
import {
  buildDocumentPathname,
  listDocuments,
  resolveContentType,
  sanitizeFileName,
  saveDocument,
} from "@/lib/db/documents";

// Body ekbar-e memory-te ashe, tai Next-er default Node runtime-i rakhi.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* ------------------------------------------------------------------ */
/* GET /api/docs                                                       */
/* ------------------------------------------------------------------ */
export async function GET(req: NextRequest) {
  const user = await getUserSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // URL theke search, filter ar skip pori. Ulta-palta value ashle default.
  const params = req.nextUrl.searchParams;
  const type = params.get("type");
  const skip = Number(params.get("skip"));

  const page = await listDocuments(user.id, {
    search: (params.get("search") ?? "").slice(0, 100),
    type: type === "pdf" || type === "image" || type === "other" ? type : "all",
    skip: Number.isInteger(skip) && skip > 0 ? skip : 0,
  });

  return NextResponse.json(page);
}

/* ------------------------------------------------------------------ */
/* POST /api/docs                                                      */
/* ------------------------------------------------------------------ */
export async function POST(req: NextRequest) {
  // 1. Session theke user. userId kokhono request body theke nei.
  const user = await getUserSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 2. Boro request body age-i bondho kori (Vercel-e limit 4.5 MB)
  const contentLength = Number(req.headers.get("content-length") ?? 0);
  if (contentLength > MAX_DOCUMENT_SIZE + 1024 * 1024) {
    return NextResponse.json({ error: "File is too large" }, { status: 413 });
  }

  // 3. multipart form theke file
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  if (file.size === 0) {
    return NextResponse.json({ error: "File is empty" }, { status: 400 });
  }

  if (file.size > MAX_DOCUMENT_SIZE) {
    return NextResponse.json({ error: "File is too large" }, { status: 413 });
  }

  // 4. Nam ar content type server-e validate kori. Client-er deya
  //    filename diye path banai na.
  const fileName = sanitizeFileName(file.name);
  const contentType = resolveContentType(fileName, file.type);

  if (!contentType) {
    return NextResponse.json(
      { error: "This file type is not allowed" },
      { status: 415 },
    );
  }

  // 5. Private blob-e upload. URL/pathname browser-e ferot jay na.
  const pathname = buildDocumentPathname(user.id, fileName);
  let blob;

  try {
    blob = await put(pathname, file, {
      access: "private",
      contentType,
      addRandomSuffix: false,
      cacheControlMaxAge: 60,
      ...blobAuth,
    });
  } catch (error) {
    console.error("Blob upload failed", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 502 });
  }

  // 6. Metadata save. Fail korle blob ta orphan hoye thakbe na.
  try {
    const document = await saveDocument(user.id, {
      pathname: blob.pathname,
      fileName,
      contentType,
      size: file.size,
    });

    return NextResponse.json({ document }, { status: 201 });
  } catch (error) {
    console.error("Document metadata save failed", error);
    await del(blob.url, blobAuth).catch(() => {});
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
