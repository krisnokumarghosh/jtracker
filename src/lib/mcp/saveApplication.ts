// File: src/lib/mcp/saveApplication.ts
import { applications, insertApplication } from "@/lib/db/applications";
import { getSheetSettings } from "@/lib/db/mcpSettings";
import { AddApplicationPayload } from "@/lib/dataInterfase/application";
import { isUnpaid } from "@/lib/constants/applicationOptions";
import { appendToSheet } from "./appendToSheet";
import { SheetColumn } from "@/lib/constants/sheetColumns";

export type McpApplicationInput = {
  companyName: string;
  jobUrl: string;
  position?: string;
  status?: string;
  jobNature?: string;
  jobType?: string;
  location?: string;
  engagementWay?: string;
  minSalary?: number;
  maxSalary?: number;
  currency?: string;
  sallaryType?: string;
  dateApplied?: string;    // Claude always sends this from its context. Fallback: UTC today.
  additionalDate?: string; // "2026-11-05"
  additionalTime?: string; // "15:00" ba "15:00:00"
  additionalNote?: string;
};

// Safety fallback only — Claude should always send dateApplied from its own context.
// Using UTC so the server timezone never influences the result.
function todayUtc() {
  return new Date().toISOString().slice(0, 10); // "2026-11-02"
}

// Form-er TimeField "15:00:00" format e save kore, tai "15:00" ke "15:00:00" banai
function normalizeTime(time?: string) {
  if (!time) return null;
  return time.length === 5 ? `${time}:00` : time;
}


// "2026-11-02" -> "11-02-2026" (mm-dd-yyyy)
// Date object use korchi na, jeno timezone-e din ek din ager/pore na hoy
function formatSheetDate(date?: string | null) {
  if (!date) return "";
  const [year, month, day] = date.split("-");
  if (!year || !month || !day) return date; // unexpected format hole jemon ache temon
  return `${month}-${day}-${year}`;
}

// Sheet-er Salary column er text: "50000 - 80000 / Monthly"
function salaryText(
  minSalary: number | null,
  maxSalary: number | null,
  sallaryType: string,
) {
  if (!minSalary && !maxSalary) return "";

  let text = "";
  if (minSalary && maxSalary) text = `${minSalary} - ${maxSalary}`;
  else if (minSalary) text = `From ${minSalary}`;
  else text = `Up to ${maxSalary}`;

  return sallaryType ? `${text} / ${sallaryType}` : text;
}

// User-er chosen column order onujayi sheet-er ekta row banay.
//
// "pattern" holo user-er chosen order, jemon: ["company", "date", "status"]
// "doc" holo save hoa job-er shob data
//
// Kaj: protita column-er naam dekhe, sei column-e ki value jabe seta ber kore.
// Shob value ek shari-te saje, sheet-e sei shari row hishebe add hoy.
function buildRow(pattern: SheetColumn[], doc: AddApplicationPayload): string[] {

  // Column naam → sheet-e ki value jabe
  const columnValues: Record<SheetColumn, string> = {
    date: formatSheetDate(doc.dateApplied),
    company: doc.companyName,
    position: doc.position,
    status: doc.status,
    jobNature: doc.jobNature,
    jobType: doc.jobType,
    location: doc.location,
    salary: salaryText(doc.minSalary, doc.maxSalary, doc.sallaryType),
    currency: doc.currency,
    appliedVia: doc.engagementWay,
    jobUrl: doc.jobUrl,
    interviewDate: formatSheetDate(doc.additionalDate) ?? "",
    interviewTime: doc.additionalTime ?? "",
    note: doc.additionalNote,
    skip: "", // faka column
  };

  // Pattern-er order onujayi value gulo sazao
  // jemon pattern = ["company", "date", "status"]
  // tahole row = ["Google", "2026-11-02", "applied"]
  return pattern.map((column) => columnValues[column]);
}

// userId ekhon parameter. Protita user-er nijer account-e save hoy.
export async function saveApplication(userId: string, input: McpApplicationInput) {
  const jobUrl = input.jobUrl.trim();

  // Step 1: Ekii job duibar save hoy na (Claude retry korle duplicate hobe na)
  // Step 1: Ekii job duibar save hoy na (Claude retry korle duplicate hobe na)
  const existing = await applications.findOne({ userId, jobUrl });

  if (existing) {
    // User "re-applied" bolle existing job-er status update koro
    if (input.status === "re-applied") {
      await applications.updateOne(
        { _id: existing._id, userId },
        {
          $set: {
            status: "re-applied",
            dateApplied: input.dateApplied ?? todayUtc(),
            updatedAt: new Date(),
          },
        },
      );

      return { result: "updated" as const, sheet: "not-connected" as const };
    }

    return { result: "duplicate" as const, sheet: "not-connected" as const };
  }
  // Step 2: Unpaid job-e salary thakbe na (tomar form-eo salary field disable hoy)
  const unpaid = isUnpaid(input.jobNature);

  // Step 3: Form-er payload-er moto hubohu shape
  // dateApplied: user jodi specific date bole (e.g. "I applied last Monday") taile sheta nao,
  // noile UTC today use koro (Claude always sends dateApplied from its own context).
  const doc: AddApplicationPayload = {
    userId,
    companyName: input.companyName.trim(),
    position: input.position?.trim() ?? "",
    dateApplied: input.dateApplied ?? todayUtc(),
    additionalDate: input.additionalDate ?? null,
    additionalTime: normalizeTime(input.additionalTime),
    jobUrl,
    engagementWay: input.engagementWay?.trim() ?? "",
    minSalary: unpaid ? null : (input.minSalary ?? null),
    maxSalary: unpaid ? null : (input.maxSalary ?? null),
    currency: unpaid ? "" : (input.currency ?? ""),
    sallaryType: unpaid ? "" : (input.sallaryType ?? ""),
    status: input.status ?? "applied",
    jobType: input.jobType ?? "",
    jobNature: input.jobNature ?? "",
    location: input.location?.trim() ?? "",
    additionalNote: input.additionalNote?.trim() ?? "",
  };

  // Step 4: Database-e save
  await insertApplication(doc);

  // Step 5: User-er sheet connect kora thakle row jog koro, noile skip
  const sheetSettings = await getSheetSettings(userId);
  if (!sheetSettings) {
    return { result: "saved" as const, sheet: "not-connected" as const };
  }

  try {
    // sheetPattern onujayi row banai — user jei order-e column set koreche shei order-e lekha hoy
    const row = buildRow(sheetSettings.sheetPattern, doc);
    await appendToSheet(row, sheetSettings.sheetId, sheetSettings.sheetTab);
    return { result: "saved" as const, sheet: "updated" as const };
  } catch (error) {
    // Sheet fail korleo database-er data thakbe
    console.error("Google Sheet error:", error);
    return { result: "saved" as const, sheet: "failed" as const };
  }
}
