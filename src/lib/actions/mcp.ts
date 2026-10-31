"use server";

// File: src/lib/actions/mcp.ts
import { getUserSession } from "../core/session";
import {
  createMcpToken,
  revokeMcpToken,
  saveSheetSettings,
  removeSheetSettings,
} from "../db/mcpSettings";
import { checkSheetAccess } from "../mcp/appendToSheet";

// User puro sheet URL paste korle tar bhitor theke ID ber kore.
// Shudhu ID dileo kaj kore.
function extractSheetId(input: string) {
  const match = input.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : input.trim();
}

// Notun connection URL banay. Purono URL bondho hoye jay.
export const generateMcpUrl = async () => {
  const user = await getUserSession();
  if (!user) return { success: false as const, error: "Unauthorized" };

  const token = await createMcpToken(user.id);
  const url = `${process.env.BASE_URL}/api/mcp?key=${token}`;

  return { success: true as const, url };
};

// Connection bondho kore (URL ar kaj korbe na)
export const revokeMcpUrl = async () => {
  const user = await getUserSession();
  if (!user) return { success: false as const, error: "Unauthorized" };

  await revokeMcpToken(user.id);
  return { success: true as const };
};

// Optional: user-er nijer Google Sheet connect kora
export const connectSheet = async (sheetInput: string, tab: string) => {
  const user = await getUserSession();
  if (!user) return { success: false as const, error: "Unauthorized" };

  const sheetId = extractSheetId(sheetInput);
  const sheetTab = tab.trim() || "Sheet1";

  if (!sheetId) {
    return { success: false as const, error: "Please enter your Google Sheet URL or ID" };
  }

  // Save korar age check: sheet khola jay kina, tab ache kina
  try {
    await checkSheetAccess(sheetId, sheetTab);
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Could not access the sheet",
    };
  }

  await saveSheetSettings(user.id, { sheetId, sheetTab });
  return { success: true as const, sheetId, sheetTab };
};

export const disconnectSheet = async () => {
  const user = await getUserSession();
  if (!user) return { success: false as const, error: "Unauthorized" };

  await removeSheetSettings(user.id);
  return { success: true as const };
};