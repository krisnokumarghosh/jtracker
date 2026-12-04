// Home page-er tin ta panel-er hishab: Upcoming, Needs follow-up, Progress.
// Shob tarikh "YYYY-MM-DD" text hishebe tulona kori, tai timezone-er jonno ek din shore jay na.

import { Applications } from "../dataInterfase/application";

export type HomeApplication = Pick<
  Applications,
  "_id" | "companyName" | "position" | "status" | "dateApplied" | "additionalDate" | "additionalTime"
>;

// Koto din uttor na ashle follow-up-er kotha mone koray
export const FOLLOW_UP_AFTER_DAYS = 14;

// Ei status gulor kaj shesh, tai agami tarikh thakleo dekhai na
const CLOSED_STATUSES = ["rejected", "ghosted", "working"];
// Ekhono kono uttor ashe ni
const WAITING_STATUSES = ["applied", "re-applied"];

function getStatus(app: { status?: string | null }) {
  return (app.status || "applied").toLowerCase();
}

// "third-phase" hoy "Third phase"
function statusName(status: string) {
  const name = status.replace(/-/g, " ");
  return name.charAt(0).toUpperCase() + name.slice(1);
}

/* ---------------- Tarikh ---------------- */

// User-er nijer ghori onujayi tarikh
export function toDateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// "2026-11-05" ba "2026-11-05T..." theke "2026-11-05". Bhul lekha hole null.
function cleanDateKey(value?: string | null) {
  return value?.match(/^\d{4}-\d{2}-\d{2}/)?.[0] ?? null;
}

export function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

/* ---------------- Upcoming ---------------- */

export type UpcomingItem = {
  app: HomeApplication;
  date: string;
  time: string | null; // "15:00"
  kind: string; // "Follow-up" ba status-er nam
};

// Aj ba tar porer shob interview ar follow-up, shobcheye kacher ta age
export function getUpcoming(list: HomeApplication[], today: string): UpcomingItem[] {
  const items: UpcomingItem[] = [];

  for (const app of list) {
    const date = cleanDateKey(app.additionalDate);
    const status = getStatus(app);
    if (!date || date < today || CLOSED_STATUSES.includes(status)) continue;

    items.push({
      app,
      date,
      time: app.additionalTime?.slice(0, 5) || null,
      kind: WAITING_STATUSES.includes(status) ? "Follow-up" : statusName(status),
    });
  }

  // Ek-i din-e shomoy chara gulo age
  return items.sort((a, b) =>
    `${a.date} ${a.time ?? ""}`.localeCompare(`${b.date} ${b.time ?? ""}`),
  );
}

/* ---------------- Needs follow-up ---------------- */

export type FollowUpItem = { app: HomeApplication; days: number };

// Uttor ashe ni emon application. Follow-up-er tarikh dile shei din theke abar gona shuru,
// ar agami tarikh thakle ekhane ashe na (seta Upcoming-e ache).
// Kom din-er gulo age: oguloy uttor pawar shombhabona beshi.
export function getFollowUps(list: HomeApplication[], today: string): FollowUpItem[] {
  const items: FollowUpItem[] = [];

  for (const app of list) {
    if (!WAITING_STATUSES.includes(getStatus(app))) continue;

    const applied = cleanDateKey(app.dateApplied);
    if (!applied) continue;

    const followedUp = cleanDateKey(app.additionalDate);
    const lastContact = followedUp && followedUp > applied ? followedUp : applied;
    const days = daysBetween(lastContact, today);
    if (days >= FOLLOW_UP_AFTER_DAYS) items.push({ app, days });
  }

  return items.sort((a, b) => a.days - b.days);
}

/* ---------------- Progress ---------------- */

export type ProgressItem = { label: string; count: number };

// Response rate-o (ApplicationStats.ts) ei status gulokei "uttor ashe ni" dhore
const NO_RESPONSE_STATUSES = [...WAITING_STATUSES, "ghosted"];

export function getProgress(list: HomeApplication[]): ProgressItem[] {
  const count = (matches: (app: HomeApplication) => boolean) => list.filter(matches).length;

  return [
    {
      label: "Interview completed",
      count: count((app) => getStatus(app) === "interview completed"),
    },
    {
      // Status interview, ar tarikh-o thik hoyeche
      label: "Interview scheduled",
      count: count((app) => getStatus(app) === "interview" && !!cleanDateKey(app.additionalDate)),
    },
    { label: "Rejected", count: count((app) => getStatus(app) === "rejected") },
    { label: "No response", count: count((app) => NO_RESPONSE_STATUSES.includes(getStatus(app))) },
  ];
}
