// File: src/lib/constants/sheetColumns.ts
// User-er likha "sheet-er column order" ke bujhe fields-e rupantor kore.
// Server (save kora) ar browser (live preview), duitai ei file use kore,
// tai eikhane googleapis ba database-er kono import nai.

// Sheet-e jete pare emon shob field
export type SheetField =
  | "date"
  | "company"
  | "jobUrl"
  | "appliedVia"
  | "status"
  | "position"
  | "jobNature"
  | "jobType"
  | "location"
  | "salary"
  | "currency"
  | "interviewDate"
  | "interviewTime"
  | "note";

// Ekta column: ekta field, ba "skip" (faka column)
export type SheetColumn = SheetField | "skip";

export const FIELD_LABELS: Record<SheetField, string> = {
  date: "Date",
  company: "Company name",
  jobUrl: "Job link",
  appliedVia: "Where you found the job",
  status: "Status",
  position: "Position / job title",
  jobNature: "Job nature",
  jobType: "Job type",
  location: "Location",
  salary: "Salary",
  currency: "Currency",
  interviewDate: "Interview date",
  interviewTime: "Interview time",
  note: "Notes",
};

// "Tap to add" chip gulo ei order-e dekhabe
export const FIELD_ORDER: SheetField[] = [
  "date",
  "company",
  "jobUrl",
  "appliedVia",
  "status",
  "position",
  "jobNature",
  "jobType",
  "location",
  "salary",
  "currency",
  "interviewDate",
  "interviewTime",
  "note",
];

// User kichu set na korle (ba purono connection-e) ei order-e lekha hoy
export const DEFAULT_PATTERN: SheetColumn[] = [
  "date",
  "company",
  "jobUrl",
  "appliedVia",
  "status",
  "position",
  "jobNature",
  "jobType",
  "location",
  "salary",
  "currency",
  "note",
];

// Notun sheet connect korar shomoy input-e prothome ja dekhabe (shudhu prothom 6 ta)
export const DEFAULT_PATTERN_TEXT = [
  "date",
  "company",
  "jobUrl",
  "appliedVia",
  "status",
  "position",
]
  .map((field) => FIELD_LABELS[field as SheetField])
  .join(", ");

// Sheet-er column-er shorbocho shonkhya (A theke Z)
export const MAX_COLUMNS = 26;

/* ------------------------------------------------------------------ */
/* Ekta naam dekhe bole kon field                                      */
/* ------------------------------------------------------------------ */

// Naam-er bhitore kichu shobdo thakleই chene, tai "Company Name",
// "where i found the job", "position/ job title", shob cholbe.
function matchColumn(token: string): SheetColumn | null {
  const raw = token.trim();

  // "-" ba "_" mane faka column
  if (/^[-_–—]+$/.test(raw)) return "skip";

  const n = raw.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!n) return null;

  const has = (...words: string[]) => words.some((word) => n.includes(word));

  // Faka column
  if (["skip", "blank", "empty", "ignore", "none", "nothing"].includes(n)) {
    return "skip";
  }

  // Interview / follow-up (age check, jeno "date" er shathe na mishe)
  if (has("interview", "followup")) {
    return has("time") ? "interviewTime" : "interviewDate";
  }

  if (has("link", "url", "description")) return "jobUrl";
  if (has("found", "via", "source", "platform", "engagement", "through", "channel")) {
    return "appliedVia";
  }
  if (has("company", "employer", "organization", "organisation", "firm")) {
    return "company";
  }
  if (has("position", "title", "role", "designation")) return "position";
  if (has("status", "stage", "progress")) return "status";
  if (has("nature", "employment")) return "jobNature";
  if (has("type", "remote", "onsite", "workplace")) return "jobType";
  if (has("location", "city", "address", "country")) return "location";
  if (has("salary", "pay", "compensation", "wage")) return "salary";
  if (has("currency")) return "currency";
  if (has("note", "remark", "comment", "extra", "info")) return "note";
  if (has("date")) return "date";

  return null;
}

/* ------------------------------------------------------------------ */
/* Pura text parse kora                                                */
/* ------------------------------------------------------------------ */

export type ParsedItem = {
  token: string; // user ja likhechilo
  column: SheetColumn | null; // null mane bujha jay ni
  duplicate: boolean; // ekii field duibar likhle true
};

// Comma, notun line, | ; > → diye alada kore. Shurur "1." "2)" er moto number bad dey,
// tai "1. date  2. company name" erokom list paste korleo kaj kore.
export function parsePattern(text: string) {
  const tokens = text
    .split(/[,\n|;>→]+/)
    .map((token) => token.replace(/^\s*\d+\s*[.)\-:]\s*/, "").trim())
    .filter(Boolean);

  const seen = new Set<SheetField>();

  const items: ParsedItem[] = tokens.map((token) => {
    const column = matchColumn(token);
    let duplicate = false;

    if (column && column !== "skip") {
      if (seen.has(column)) duplicate = true;
      else seen.add(column);
    }
    return { token, column, duplicate };
  });

  const unknown = items.filter((item) => !item.column).map((item) => item.token);
  const duplicates = items.filter((item) => item.duplicate).map((item) => item.token);
  const columns = items
    .filter((item) => item.column && !item.duplicate)
    .map((item) => item.column as SheetColumn);

  return { items, columns, unknown, duplicates };
}

// Pattern save kora jabe kina
export function isPatternValid(parsed: ReturnType<typeof parsePattern>) {
  return (
    parsed.items.length > 0 &&
    parsed.items.length <= MAX_COLUMNS &&
    parsed.unknown.length === 0 &&
    parsed.duplicates.length === 0
  );
}

// Column list ke abar text-e rupantor (edit korar shomoy input-e dekhanor jonno)
export function patternToText(pattern: SheetColumn[]) {
  return pattern
    .map((column) => (column === "skip" ? "Blank" : FIELD_LABELS[column]))
    .join(", ");
}

// Input-er shesh-e ekta notun column-er naam jog kore
export function appendColumn(text: string, label: string) {
  const base = text.trim().replace(/[,;\s]+$/, "");
  return base ? `${base}, ${label}` : label;
}