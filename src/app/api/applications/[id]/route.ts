import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { db } from "@/lib/db/mongodb";
import { getUserSession } from "@/lib/core/session";

const applications = db.collection("applications");

// Express e req.params.id paitam. Next.js e params ekta Promise, tai await lagbe.
type Context = { params: Promise<{ id: string }> };

/* ------------------------------------------------------------------ */
/* PATCH /api/applications/abc123                                      */
/* Ekta application er kichu field bodlao (jemon status)               */
/* ------------------------------------------------------------------ */
export async function PATCH(req: Request, { params }: Context) {
  const user = await getUserSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // URL er [id] ongsho ta ekhane paba
  const { id } = await params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Shudhu ei 4 ta field bodlano jabe, baki kichu na
  const updates: Record<string, string> = {};
  if (typeof body.company === "string") updates.company = body.company.trim();
  if (typeof body.position === "string") updates.position = body.position.trim();
  if (typeof body.status === "string") updates.status = body.status;
  if (typeof body.notes === "string") updates.notes = body.notes;

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  // _id AR userId duitai mile gele tobei update hobe.
  // Tai onno user er application bodlano jabe na.
  const result = await applications.updateOne(
    { _id: new ObjectId(id), userId: user.id },
    { $set: updates },
  );

  if (result.matchedCount === 0) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}

/* ------------------------------------------------------------------ */
/* DELETE /api/applications/abc123                                     */
/* Ekta application delete koro                                        */
/* ------------------------------------------------------------------ */
export async function DELETE(_req: Request, { params }: Context) {
  const user = await getUserSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  // Ekhaneo _id + userId duitai match korte hobe
  const result = await applications.deleteOne({
    _id: new ObjectId(id),
    userId: user.id,
  });

  if (result.deletedCount === 0) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}