// File: src/lib/mcp/syncApplicationToSheet.ts
// Ekta application ke user-er Google Sheet-e row hishebe jog kore,
// user-er nijer set kora column order onujayi.
// Shudhu Claude (MCP) er path-e use hoy. Website-er form shudhu website-e save kore.
import { getSheetSettings } from "@/lib/db/mcpSettings";
import { AddApplicationPayload } from "@/lib/dataInterfase/application";
import { SheetField } from "@/lib/constants/sheetColumns";
import { appendToSheet } from "./appendToSheet";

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

// Ferot dey: "updated" (row jog holo), "failed" (sheet-e shomoshya),
//            "not-connected" (user sheet connect kore ni)
// Eta kokhono error throw kore na, tai sheet fail korleo application save atke na.
export async function syncApplicationToSheet(userId: string, doc: AddApplicationPayload) {
  const sheetSettings = await getSheetSettings(userId);
  if (!sheetSettings) {
    return "not-connected" as const;
  }

  try {
    // Shob possible value ekhane ready, user-er pattern ja chay shetai nibo
    const values: Record<SheetField, string> = {
      date: doc.dateApplied,
      company: doc.companyName,
      jobUrl: doc.jobUrl,
      appliedVia: doc.engagementWay,
      status: doc.status,
      position: doc.position,
      jobNature: doc.jobNature,
      jobType: doc.jobType,
      location: doc.location,
      salary: salaryText(doc.minSalary, doc.maxSalary, doc.sallaryType),
      currency: doc.currency,
      interviewDate: doc.additionalDate ?? "",
      interviewTime: doc.additionalTime ?? "",
      note: doc.additionalNote,
    };

    // User-er column order onujayi row banai. "skip" mane faka cell.
    const row = sheetSettings.sheetPattern.map((column) =>
      column === "skip" ? "" : (values[column] ?? ""),
    );

    // Shesh-er faka cell gulo kete dei, majhkhane-r gulo thake (jeno order na bhange)
    while (row.length > 1 && row[row.length - 1] === "") {
      row.pop();
    }

    await appendToSheet(row, sheetSettings.sheetId, sheetSettings.sheetTab);
    return "updated" as const;
  } catch (error) {
    console.error("Google Sheet error:", error);
    return "failed" as const;
  }
}