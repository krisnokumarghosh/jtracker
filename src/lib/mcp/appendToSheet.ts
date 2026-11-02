// File: src/lib/mcp/appendToSheet.ts
import { google } from "googleapis";

// Sheet-er column order (heading-er naam jai thakuk, shudhu order dhorbo):
//   A Date | B Company | C Job link | D Where found | E Status | F Position
//   G theke extra: Job nature, Job type, Location, Salary, Currency, Notes

/* ------------------------------------------------------------------ */
/* Google client                                                       */
/* ------------------------------------------------------------------ */

// Private key-ke shobkhetre-i thik format-e ane:
//  - Vercel-e bhul kore dewa shuru/shesh-er " ba ' bad dey
//  - "\n" (duita akkhor) ke asol notun line-e bodle
function normalizePrivateKey(raw: string) {
  let key = raw.trim();

  const hasDoubleQuotes = key.startsWith('"') && key.endsWith('"');
  const hasSingleQuotes = key.startsWith("'") && key.endsWith("'");
  if (hasDoubleQuotes || hasSingleQuotes) {
    key = key.slice(1, -1);
  }

  return key.replace(/\\n/g, "\n");
}

// Service account diye Google Sheets client banay.
function getSheetsClient() {
  const email = process.env.GOOGLE_CLIENT_EMAIL?.trim();
  const privateKey = process.env.GOOGLE_PRIVATE_KEY;

  if (!email || !privateKey) {
    throw new Error("Google service account is not configured on the server");
  }

  const auth = new google.auth.JWT({
    email,
    key: normalizePrivateKey(privateKey),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  return google.sheets({ version: "v4", auth });
}

// Google-er error theke HTTP status (403, 404...) ber kore
function getErrorStatus(error: unknown): number | undefined {
  const e = error as {
    code?: number | string;
    status?: number;
    response?: { status?: number };
  };
  const code = typeof e?.code === "number" ? e.code : undefined;
  return e?.response?.status ?? e?.status ?? code;
}

/* ------------------------------------------------------------------ */
/* Row jog kora                                                        */
/* ------------------------------------------------------------------ */

// Sheet-er shesh-e ekta notun row jog kore. Row ta A column theke shuru hoy,
// tai `row`-er prothom item A te, dwitiyo B te, ei bhabe jay.
export async function appendToSheet(
  row: (string | number)[],
  sheetId: string,
  tab: string,
) {
  const sheets = getSheetsClient();

  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: `'${tab}'!A1`,
    valueInputOption: "USER_ENTERED",
    insertDataOption: "INSERT_ROWS",
    requestBody: { values: [row] },
  });
}

/* ------------------------------------------------------------------ */
/* Connect korar shomoy check                                          */
/* ------------------------------------------------------------------ */

// 1) Sheet khola jay kina  2) Tab ache kina  3) Robot Editor kina
export async function checkSheetAccess(sheetId: string, tab: string) {
  const sheets = getSheetsClient();

  // 1 + 2: sheet-er tab-er naam gulo ane
  let titles: string[] = [];
  try {
    const res = await sheets.spreadsheets.get({
      spreadsheetId: sheetId,
      fields: "sheets.properties.title",
    });
    titles = (res.data.sheets ?? []).map((s) => s.properties?.title ?? "");
  } catch (error) {
    // Asol error server-er log-e thake (Vercel logs-e dekha jay)
    console.error("checkSheetAccess error:", error);

    const status = getErrorStatus(error);
    const message = error instanceof Error ? error.message : "";

    if (message.includes("has not been used") || message.includes("is disabled")) {
      throw new Error("Google Sheets API is not enabled in the Google Cloud project.");
    }
    if (status === 404) {
      throw new Error("Sheet not found. Check the Sheet URL or ID.");
    }
    if (status === 403) {
      throw new Error(
        "Access denied. Share the sheet with the email shown below as Editor.",
      );
    }
    throw new Error(
      "Google login failed on the server. The site owner must check GOOGLE_CLIENT_EMAIL and GOOGLE_PRIVATE_KEY.",
    );
  }

  if (!titles.includes(tab)) {
    throw new Error(
      `Tab "${tab}" not found. Available tabs: ${titles.join(", ")}`,
    );
  }

  // 3: Robot Editor kina. Khali batchUpdate kichu bodlay na,
  // kintu Editor na hole 403 dey. (Viewer porte pare, likhte pare na.)
  try {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: sheetId,
      requestBody: { requests: [] },
    });
  } catch (error) {
    if (getErrorStatus(error) === 403) {
      throw new Error(
        "The robot can read this sheet but cannot edit it. In Share, change its role to Editor.",
      );
    }
    // Onno kono error hole ei check ta ignore kori, connect atkabo na
  }
}