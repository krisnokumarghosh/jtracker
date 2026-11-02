// File: src/lib/mcp/saveApplication.ts
import { applications, insertApplication } from "@/lib/db/applications";
import { getSheetSettings } from "@/lib/db/mcpSettings";
import { AddApplicationPayload } from "@/lib/dataInterfase/application";
import { isUnpaid } from "@/lib/constants/applicationOptions";
import { appendToSheet } from "./appendToSheet";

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

// userId ekhon parameter. Protita user-er nijer account-e save hoy.
export async function saveApplication(userId: string, input: McpApplicationInput) {
  const jobUrl = input.jobUrl.trim();

  // Step 1: Ekii job duibar save hoy na (Claude retry korle duplicate hobe na)
  const existing = await applications.findOne({ userId, jobUrl });
  if (existing) {
    return { result: "duplicate" as const, sheet: "not-connected" as const };
  }

  // Step 2: Unpaid job-e salary thakbe na (tomar form-eo salary field disable hoy)
  const unpaid = isUnpaid(input.jobNature);

  // Step 3: Form-er payload-er moto hubohu shape
  // dateApplied: user jodi specific date bole (e.g. "I applied last Monday") taile sheta nao,
  // noile ajker Dhaka date use koro.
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
    await appendToSheet(
      [
        doc.dateApplied,
        doc.companyName,
        doc.position,
        doc.status,
        doc.jobNature,
        doc.jobType,
        doc.location,
        salaryText(doc.minSalary, doc.maxSalary, doc.sallaryType),
        doc.currency,
        doc.engagementWay,
        doc.jobUrl,
      ],
      sheetSettings.sheetId,
      sheetSettings.sheetTab,
    );
    return { result: "saved" as const, sheet: "updated" as const };
  } catch (error) {
    // Sheet fail korleo database-er data thakbe
    console.error("Google Sheet error:", error);
    return { result: "saved" as const, sheet: "failed" as const };
  }
}
