import { Filter, Document } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/mongodb";
import { getUserSession } from "@/lib/core/session";

// MongoDB er "applications" collection (Express e Model er moto)
const applications = db.collection("applications");

/* ------------------------------------------------------------------ */
/* GET /api/applications                                               */
/* Supports: ?page=1&limit=15&status=applied&jobType=remote           */
/* Also returns distinct filter options from DB                        */
/* ------------------------------------------------------------------ */
export async function GET(req: NextRequest) {
  // Step 1: User login ache kina check
  const user = await getUserSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
 
  // Step 2: URL theke value gulo nei
  const { searchParams } = req.nextUrl;
  const page = Number(searchParams.get("page")) || 1;
  const limit = Number(searchParams.get("limit")) || 15;
  const status = searchParams.get("status") || "";
  const jobType = searchParams.get("jobType") || "";
  const jobNature = searchParams.get("jobNature") || "";
  const search = searchParams.get("search") || "";
  const sort = searchParams.get("sort") === "asc" ? 1 : -1; // asc = purono age
 
  // Step 3: Database query banai (shudhu nijer data)
  const query: Filter<Document> = { userId: user.id };
 
  if (status) {
    query.status = status;
  }
 
  if (jobType) {
    query.jobType = jobType;
  }

   if (jobNature) {
    query.jobNature = jobNature;
  }
 
  if (search) {
    // special character thakle jate error na hoy
    const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    query.$or = [
      { companyName: { $regex: safeSearch, $options: "i" } },
      { position: { $regex: safeSearch, $options: "i" } },
    ];
  }
 
  // Step 4: Koyta data bad dibo
  const skip = (page - 1) * limit;
 
  // Step 5: Data ar total count ane
  const list = await applications
    .find(query)
    .sort({ dateApplied: sort, _id: sort })
    .skip(skip)
    .limit(limit)
    .toArray();
 
  const total = await applications.countDocuments(query);
 
  // Step 6: Aro data ache kina
  const hasMore = skip + list.length < total;
 
  // Step 7: Response pathai
  return NextResponse.json({
    success: true,
    total,
    page,
    limit,
    hasMore,
    applications: list,
  });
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

  const userId = user.id;

  const findExisting = await applications.findOne({
    userId,
    jobUrl: body.jobUrl,
  });

  if (findExisting) {
    // Duplicate, kintu user "re-applied" select koreche -> existing job update koro
    if (body.status === "re-applied") {
      const result = await applications.updateOne(
        { _id: findExisting._id, userId },
        {
          $set: {
            status: "re-applied",
            dateApplied: body.dateApplied,
            updatedAt: new Date(),
          },
        },
      );

      return NextResponse.json(
        {
          acknowledged: result.acknowledged,
          insertedId: findExisting._id.toString(),
          updated: true,
        },
        { status: 200 },
      );
    }

    // Otherwise age-er moto warning
    return NextResponse.json(
      {
        error:
          "You already applied to this job. Select 're-applied' status to update it.",
      },
      { status: 409 },
    );
  }


  // 4. Save korar data. userId body theke na, login session theke
  const newApplication = {
    ...body,
    userId,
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
