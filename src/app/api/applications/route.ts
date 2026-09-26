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
  return NextResponse.json({ applications: list });
}

/* ------------------------------------------------------------------ */
/* POST /api/applications                                              */
/* Notun application save koro                                         */
/* ------------------------------------------------------------------ */
export async function POST(req: Request) {
  // 1. Login check
  const user = await getUserSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 2. Body porho (Express er req.body). Vul JSON hole null hoye jabe
  const body = await req.json().catch(() => null);
  console.log(body)

  // 3. Validation: company ar position lagbei, ar text hote hobe
  if (
    typeof body?.company !== "string" || body.company.trim() === "" ||
    typeof body?.position !== "string" || body.position.trim() === ""
  ) {
    return NextResponse.json(
      { error: "company and position are required" },
      { status: 400 },
    );
  }

  // 4. Body theke shudhu ja dorkar sheta nichhi.
  //    (puro body sorasori save korle keu userId ba onno kichu fake pathate pare)
  // const newApplication = {
  //   userId: user.id, // body theke na, login session theke
  //   company: body.company.trim(),
  //   position: body.position.trim(),
  //   status: typeof body.status === "string" ? body.status : "applied",
  //   notes: typeof body.notes === "string" ? body.notes : "",
  //   createdAt: new Date(),
  // };

  // 5. MongoDB te save koro
  const result = await applications.insertOne(body);

  // 6. Save howa data ta 201 (Created) diye ferot dao
  return NextResponse.json(
    { application: { _id: result.insertedId, ...body } },
    { status: 201 },
  );
}