"use server";

// File: src/lib/actions/mcp.ts
import { getUserSession } from "../core/session";
import {
  createMcpToken,
  revokeMcpToken,
  saveSheetSettings,
  updateSheetPattern,
  removeSheetSettings,
} from "../db/mcpSettings";
import { checkSheetAccess } from "../mcp/appendToSheet";
import {
  MAX_COLUMNS,
  parsePattern,
  SheetColumn,
} from "../constants/sheetColumns";

// User puro sheet URL paste korle tar bhitor theke ID ber kore.
// Shudhu ID dileo kaj kore.
function extractSheetId(input: string) {
  const match = input.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : input.trim();
}

// User-er likha column order thik ache kina dekhe.
// Thik hole column-er list, na hole bhalo error message dey.
function checkPattern(
  text: string,
): { ok: true; columns: SheetColumn[] } | { ok: false; error: string } {
  const parsed = parsePattern(text);

  if (parsed.items.length === 0) {
    return { ok: false, error: "Please write your sheet's column order." };
  }
  if (parsed.unknown.length > 0) {
    return {
      ok: false,
      error: `Could not understand: ${parsed.unknown.join(", ")}. Use names like Date, Company, Job link, Status, Position.`,
    };
  }
  if (parsed.duplicates.length > 0) {
    return {
      ok: false,
      error: `These columns are repeated: ${parsed.duplicates.join(", ")}.`,
    };
  }
  if (parsed.items.length > MAX_COLUMNS) {
    return { ok: false, error: `Too many columns. The limit is ${MAX_COLUMNS}.` };
  }

  return { ok: true, columns: parsed.columns };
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

// Optional: user-er nijer Google Sheet ar tar column order connect kora
export const connectSheet = async (
  sheetInput: string,
  tab: string,
  patternText: string,
) => {
  const user = await getUserSession();
  if (!user) return { success: false as const, error: "Unauthorized" };

  const sheetId = extractSheetId(sheetInput);
  const sheetTab = tab.trim() || "Sheet1";

  if (!sheetId) {
    return { success: false as const, error: "Please enter your Google Sheet URL or ID" };
  }

  // Column order age check
  const pattern = checkPattern(patternText);
  if (!pattern.ok) {
    return { success: false as const, error: pattern.error };
  }

  // Save korar age test: sheet khola jay kina, tab ache kina, robot Editor kina
  try {
    await checkSheetAccess(sheetId, sheetTab);
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Could not access the sheet",
    };
  }

  await saveSheetSettings(user.id, {
    sheetId,
    sheetTab,
    sheetPattern: pattern.columns,
  });

  return {
    success: true as const,
    sheetId,
    sheetTab,
    sheetPattern: pattern.columns,
  };
};

// Sheet connect kora obosthay shudhu column order bodlay
export const changeSheetPattern = async (patternText: string) => {
  const user = await getUserSession();
  if (!user) return { success: false as const, error: "Unauthorized" };

  const pattern = checkPattern(patternText);
  if (!pattern.ok) {
    return { success: false as const, error: pattern.error };
  }

  await updateSheetPattern(user.id, pattern.columns);
  return { success: true as const, sheetPattern: pattern.columns };
};

export const disconnectSheet = async () => {
  const user = await getUserSession();
  if (!user) return { success: false as const, error: "Unauthorized" };

  await removeSheetSettings(user.id);
  return { success: true as const };
};