import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { db } from "@/lib/db/mongodb";
import { getUserSession } from "@/lib/core/session";

const applications = db.collection("applications");

// Next.js-e params ekta Promise, tai await lage
type Context = { params: Promise<{ id: string }> };

// Login ache kina + id valid kina. Protita handler-er age eta chalai.
async function checkAccess(id: string) {
  const user = await getUserSession();
  if (!user) {
    return { user: null, error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (!ObjectId.isValid(id)) {
    return { user: null, error: NextResponse.json({ error: "Invalid id" }, { status: 400 }) };
  }
  return { user, error: null };
}

/* GET /api/applications/abc123 — ekta application-er shob data */
export async function GET(_req: Request, { params }: Context) {
  const { id } = await params;
  const { user, error } = await checkAccess(id);
  if (!user) return error;

  // _id AND userId duitai mile gele tobei data pabe (onner data pabe na)
  const doc = await applications.findOne({ _id: new ObjectId(id), userId: user.id });
  if (!doc) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }

  return NextResponse.json(doc);
}

/* PATCH /api/applications/abc123 — body-te ja ache shudhu seta update hoy */
export async function PATCH(req: Request, { params }: Context) {
  const { id } = await params;
  const { user, error } = await checkAccess(id);
  if (!user) return error;

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Shudhu ei field gulo-i bodlano jabe (userId-er moto field bodlano jabe na)
  const TEXT_FIELDS = [
    "companyName", "position", "jobUrl", "engagementWay", "location",
    "status", "jobType", "jobNature", "currency", "sallaryType",
    "additionalNote", "dateApplied", "additionalDate", "additionalTime",
  ];
  const NUMBER_FIELDS = ["minSalary", "maxSalary"];

  const updates: Record<string, unknown> = {};

  for (const field of TEXT_FIELDS) {
    if (typeof body[field] === "string") updates[field] = body[field].trim();
    // date/time khali kora jay: null pathale null-i thake
    if (body[field] === null && (field === "additionalDate" || field === "additionalTime")) {
      updates[field] = null;
    }
  }

  for (const field of NUMBER_FIELDS) {
    if (body[field] === null || typeof body[field] === "number") updates[field] = body[field];
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  updates.updatedAt = new Date();

  const result = await applications.updateOne(
    { _id: new ObjectId(id), userId: user.id },
    { $set: updates },
  );

  if (result.matchedCount === 0) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}

/* DELETE /api/applications/abc123 */
export async function DELETE(_req: Request, { params }: Context) {
  const { id } = await params;
  const { user, error } = await checkAccess(id);
  if (!user) return error;

  const result = await applications.deleteOne({ _id: new ObjectId(id), userId: user.id });
  if (result.deletedCount === 0) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}