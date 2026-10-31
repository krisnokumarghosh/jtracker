// File: src/lib/db/mcpSettings.ts
// Claude connection token + user-er optional Google Sheet setting
import { createHash, randomBytes } from "crypto";
import { db } from "@/lib/db/mongodb";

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

export type SheetSettings = { sheetId: string; sheetTab: string };

// User sheet connect kore thakle setting dey, noile null
export async function getSheetSettings(
  userId: string,
): Promise<SheetSettings | null> {
  const doc = await userSettings.findOne({ userId });
  if (!doc?.sheetId) return null;
  return { sheetId: doc.sheetId as string, sheetTab: (doc.sheetTab as string) || "Sheet1" };
}

export async function saveSheetSettings(userId: string, settings: SheetSettings) {
  await userSettings.updateOne({ userId }, { $set: settings }, { upsert: true });
}

export async function removeSheetSettings(userId: string) {
  await userSettings.updateOne(
    { userId },
    { $unset: { sheetId: "", sheetTab: "" } },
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