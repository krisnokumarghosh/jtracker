// File: src/app/api/docs/[id]/route.ts
// GET    /api/docs/:id            -> private blob stream (Read)
// GET    /api/docs/:id?download=1 -> attachment download
// DELETE /api/docs/:id            -> blob + metadata delete
import { del, get } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import { getUserSession } from "@/lib/core/session";
import { blobAuth } from "@/lib/blob";
import { INLINE_DOCUMENT_TYPES } from "@/lib/constants/documents";
import {
  deleteDocumentRecord,
  findOwnedDocument,
} from "@/lib/db/documents";

type Context = { params: Promise<{ id: string }> };

// Header-e newline/quote dhukle response corrupt hoy. Tai ASCII fallback
// ar RFC 5987 encoded nam duitai pathai.
function contentDisposition(fileName: string, inline: boolean) {
  const fallback = fileName
    .replace(/[^\x20-\x7e]/g, "_")
    .replace(/["\\]/g, "_");

  const encoded = encodeURIComponent(fileName).replace(
    /['()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  );

  return `${inline ? "inline" : "attachment"}; filename="${fallback}"; filename*=UTF-8''${encoded}`;
}

/* ------------------------------------------------------------------ */
/* GET /api/docs/:id                                                   */
/* ------------------------------------------------------------------ */
export async function GET(req: NextRequest, { params }: Context) {
  const { id } = await params;

  // Session check + ownership check. Onner document-er id dile 404.
  const user = await getUserSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const document = await findOwnedDocument(user.id, id);
  if (!document) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  // Private blob shudhu server theke, token diye pora jay. Browser-e
  // asol blob URL kokhono jay na.
  let blob;

  try {
    blob = await get(document.pathname, {
      access: "private",
      ...blobAuth,
    });
  } catch (error) {
    console.error("Blob read failed", error);
    return NextResponse.json({ error: "Could not open document" }, { status: 502 });
  }

  if (!blob || blob.statusCode !== 200 || !blob.stream) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  // PDF/image browser-e khola jay. Baki shob (docx, xlsx, etc.) download hoy.
  // Ei allowlist-e HTML/SVG nai, tai stored XSS-er sujog nei.
  const wantsDownload = req.nextUrl.searchParams.get("download") === "1";
  const inline = !wantsDownload && INLINE_DOCUMENT_TYPES.has(document.contentType);

  return new NextResponse(blob.stream, {
    status: 200,
    headers: {
      "Content-Type": document.contentType,
      "Content-Length": String(document.size),
      "Content-Disposition": contentDisposition(document.fileName, inline),
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    },
  });
}

/* ------------------------------------------------------------------ */
/* DELETE /api/docs/:id                                                */
/* ------------------------------------------------------------------ */
export async function DELETE(_req: NextRequest, { params }: Context) {
  const { id } = await params;

  const user = await getUserSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const document = await findOwnedDocument(user.id, id);
  if (!document) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  // Prothome blob delete. Fail korle metadata rekhe dei, jate user abar
  // try korte pare. del() idempotent, tai double delete-e error hoy na.
  try {
    await del(document.pathname, blobAuth);
  } catch (error) {
    console.error("Blob delete failed", error);
    return NextResponse.json({ error: "Could not delete document" }, { status: 502 });
  }

  await deleteDocumentRecord(user.id, id);

  return new NextResponse(null, { status: 204 });
}
