// File: src/lib/mcp/appendToSheet.ts
import { google } from "googleapis";

// Column order: Date, Company, Position, Status, Job Nature, Job Type,
//               Location, Salary, Currency, Applied Via, Job URL   (A theke K)

// Service account diye Google Sheets client banay.
// (Eta tomar nijer account, shob user-er sheet eikhane share kora hoy)
function getSheetsClient() {
  const email = process.env.GOOGLE_CLIENT_EMAIL;
  const privateKey = process.env.GOOGLE_PRIVATE_KEY;

  if (!email || !privateKey) {
    throw new Error("Google service account is not configured on the server");
  }

  const auth = new google.auth.JWT({
    email,
    // .env-e newline "\n" text hishebe thake, ekhane asol newline banai
    key: privateKey.replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  return google.sheets({ version: "v4", auth });
}

// Sheet-er shesh-e ekta notun row jog kore
export async function appendToSheet(
  row: (string | number)[],
  sheetId: string,
  tab: string,
) {
  const sheets = getSheetsClient();

  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: `'${tab}'!A:K`,
    valueInputOption: "USER_ENTERED",
    insertDataOption: "INSERT_ROWS",
    requestBody: { values: [row] },
  });
}

// User sheet connect korar shomoy check: access ache kina, tab ache kina
export async function checkSheetAccess(sheetId: string, tab: string) {
  const sheets = getSheetsClient();

  let titles: string[] = [];
  try {
    const res = await sheets.spreadsheets.get({
      spreadsheetId: sheetId,
      fields: "sheets.properties.title",
    });
    titles = (res.data.sheets ?? []).map((s) => s.properties?.title ?? "");
  } catch {
    throw new Error(
      "Cannot open this sheet. Check the Sheet ID and make sure you shared it with the email shown below as Editor.",
    );
  }

  if (!titles.includes(tab)) {
    throw new Error(
      `Tab "${tab}" not found. Available tabs: ${titles.join(", ")}`,
    );
  }
}