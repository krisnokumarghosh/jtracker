// File: src/lib/db/mcpSettings.ts
// Claude connection token + user-er optional Google Sheet setting
import { createHash, randomBytes } from "crypto";
import { db } from "@/lib/db/mongodb";
import { DEFAULT_PATTERN, SheetColumn } from "@/lib/constants/sheetColumns";

const mcpTokens = db.collection("mcpTokens");
const userSettings = db.collection("userSettings");

// Token ke database-e hash kore rakhi (password-er moto).
// Database leak holeo keu asol token pabe na.
function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

/* ------------------------------------------------------------------ */
/* Token                                                               */
/* ------------------------------------------------------------------ */

// Notun token banay. Protita user-er ekta-i token thake,
// notun banale purono ta bondho hoye jay.
export async function createMcpToken(userId: string) {
  const token = "jt_" + randomBytes(32).toString("hex");

  await mcpTokens.replaceOne(
    { userId },
    { userId, tokenHash: hashToken(token), createdAt: new Date() },
    { upsert: true },
  );

  return token; // asol token ekhanei shesh-bar dekha jay
}

// URL-er key theke user ke chine ber kore. Na mille null.
export async function findUserIdByToken(token: string) {
  const doc = await mcpTokens.findOne({ tokenHash: hashToken(token) });
  return doc ? (doc.userId as string) : null;
}

export async function revokeMcpToken(userId: string) {
  await mcpTokens.deleteOne({ userId });
}

/* ------------------------------------------------------------------ */
/* Optional Google Sheet                                               */
/* ------------------------------------------------------------------ */

export type SheetSettings = {
  sheetId: string;
  sheetTab: string;
  sheetPattern: SheetColumn[]; // sheet-er column order, jemon ["date","company","jobUrl",...]
};

// User sheet connect kore thakle setting dey, noile null
export async function getSheetSettings(
  userId: string,
): Promise<SheetSettings | null> {
  const doc = await userSettings.findOne({ userId });
  if (!doc?.sheetId) return null;

  // Purono connection-e pattern nai, tai default order
  const saved = doc.sheetPattern as SheetColumn[] | undefined;
  const hasPattern = Array.isArray(saved) && saved.length > 0;

  return {
    sheetId: doc.sheetId as string,
    sheetTab: (doc.sheetTab as string) || "Sheet1",
    sheetPattern: hasPattern ? saved : DEFAULT_PATTERN,
  };
}

export async function saveSheetSettings(userId: string, settings: SheetSettings) {
  await userSettings.updateOne({ userId }, { $set: settings }, { upsert: true });
}

// Shudhu column order bodlay, sheet ID ar tab ager moto thake
export async function updateSheetPattern(userId: string, pattern: SheetColumn[]) {
  await userSettings.updateOne({ userId }, { $set: { sheetPattern: pattern } });
}

export async function removeSheetSettings(userId: string) {
  await userSettings.updateOne(
    { userId },
    { $unset: { sheetId: "", sheetTab: "", sheetPattern: "" } },
  );
}

/* ------------------------------------------------------------------ */
/* Settings page-er jonno ekshathe shob status                         */
/* ------------------------------------------------------------------ */

export async function getIntegrationStatus(userId: string) {
  const token = await mcpTokens.findOne({ userId });
  const sheet = await getSheetSettings(userId);

  return {
    hasToken: !!token,
    sheet,
    // User ke bolbo "ei email-e sheet share koro". Eta secret na.
    serviceAccountEmail: process.env.GOOGLE_CLIENT_EMAIL ?? "",
  };
}