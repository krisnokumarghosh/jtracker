import { NextResponse } from "next/server";
import { db } from "@/lib/db/mongodb";
import { getUserSession } from "@/lib/core/session";

// MongoDB er "applications" collection (Express e Model er moto)
const applications = db.collection("applications");

/* ------------------------------------------------------------------ */
/* GET /api/applications                                               */
/* Logged in user er shob application dekhao                           */
/* ------------------------------------------------------------------ */
export async function GET() {
  // 1. Ke login ache? Keu na thakle 401 (Unauthorized) return koro
  const user = await getUserSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 2. Shudhu ei user er application gulo ano (userId diye filter)
  const list = await applications
    .find({ userId: user.id })
    .sort({ createdAt: -1 }) // notun gulo age
    .toArray();

  // 3. JSON hishebe pathao (Express er res.json())
  return NextResponse.json(
    {
      success: true,
      total: list.length,
      applications: list,
    },
    { status: 200 },
  );
}

/* ------------------------------------------------------------------ */
/* POST /api/applications                                              */
/* Notun application save koro                                         */
/* ------------------------------------------------------------------ */
export async function POST(req: Request) {
  // 1. Login check
  const user = await getUserSession();
  console.log("user console:", user);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 2. Body porho (Express er req.body). Vul JSON hole null hoye jabe
  const body = await req.json().catch(() => null);
  console.log(body);

  // 3. Validation: companyName, jobUrl, dateApplied lagbei
  if (
    typeof body?.companyName !== "string" ||
    body.companyName.trim() === "" ||
    typeof body?.jobUrl !== "string" ||
    body.jobUrl.trim() === "" ||
    !body?.dateApplied
  ) {
    return NextResponse.json(
      { error: "companyName, jobUrl and dateApplied are required" },
      { status: 400 },
    );
  }

  // 4. Save korar data. userId body theke na, login session theke
  const newApplication = {
    ...body,
    appliedAt: new Date(),
  };

  // 5. MongoDB te save koro
  const result = await applications.insertOne(newApplication);

  // 6. Modal ja expect kore (AddApplicationResponse) sheta ferot dao
  return NextResponse.json(
    {
      acknowledged: result.acknowledged,
      insertedId: result.insertedId.toString(),
    },
    { status: 201 },
  );
}
