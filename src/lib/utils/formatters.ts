// File: src/lib/utils/formatters.ts
// Shared formatting helpers for applications and details views.
// Ensures deterministic rendering on both server and client without timezone shifts.

import { Applications } from "../dataInterfase/application";
import { parseDate, parseTime, type DateValue, type Time } from "@internationalized/date";

/* ------------------------------------------------------------------ */
/* Date Formatter                                                     */
/* ------------------------------------------------------------------ */

// Formats "YYYY-MM-DD" or ISO date to "Nov 10, 2026" without timezone shift
export function formatDate(date?: string | null): string {
  if (!date) return "—";
  const match = date.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const [, year, month, day] = match;
    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];
    const monthName = months[parseInt(month, 10) - 1] ?? month;
    return `${monthName} ${parseInt(day, 10)}, ${year}`;
  }
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/* ------------------------------------------------------------------ */
/* Safe Date/Time Parsers for HeroUI DatePicker/TimeField              */
/* ------------------------------------------------------------------ */

export function safeParseDate(value?: string | null): DateValue | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  try {
    return parseDate(value);
  } catch {
    return null;
  }
}

export function safeParseTime(value?: string | null): Time | null {
  if (!value) return null;
  try {
    return parseTime(value);
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Salary Formatter                                                   */
/* ------------------------------------------------------------------ */

export function formatSalary(
  minOrApp?: Applications | string | number | null,
  max?: string | number | null,
  currency?: string | null,
  type?: string | null,
): string {
  let minVal: string | number | null | undefined;
  let maxVal: string | number | null | undefined;
  let curVal: string | null | undefined;
  let typVal: string | null | undefined;

  if (minOrApp && typeof minOrApp === "object" && "minSalary" in minOrApp) {
    minVal = minOrApp.minSalary;
    maxVal = minOrApp.maxSalary;
    curVal = minOrApp.currency;
    typVal = minOrApp.sallaryType;
  } else {
    minVal = minOrApp;
    maxVal = max;
    curVal = currency;
    typVal = type;
  }

  const minStr = minVal !== null && minVal !== undefined ? String(minVal).trim() : "";
  const maxStr = maxVal !== null && maxVal !== undefined ? String(maxVal).trim() : "";

  if (!minStr && !maxStr) return "—";

  const curSuffix = curVal ? ` ${curVal}` : "";
  const typSuffix = typVal ? ` / ${typVal}` : "";

  if (minStr && maxStr) {
    return `${minStr} - ${maxStr}${curSuffix}${typSuffix}`;
  }
  if (minStr) {
    return `From ${minStr}${curSuffix}${typSuffix}`;
  }
  return `Up to ${maxStr}${curSuffix}${typSuffix}`;
}

/* ------------------------------------------------------------------ */
/* Status Colors & Badges                                             */
/* ------------------------------------------------------------------ */

export function getStatusColors(status?: string | null): { dot: string; badge: string } {
  const s = (status || "").toLowerCase();
  if (s === "applied") {
    return { dot: "bg-zinc-300", badge: "bg-white/10 text-zinc-200 border-white/20" };
  }
  if (s === "re-applied") {
    return { dot: "bg-[#F7B98F]", badge: "bg-[#F7B98F]/10 text-[#F7B98F] border-[#F7B98F]/30" };
  }
  if (s === "second-phase") {
    return { dot: "bg-[#8EC5F7]", badge: "bg-[#8EC5F7]/10 text-[#8EC5F7] border-[#8EC5F7]/30" };
  }
  if (s === "third-phase") {
    return { dot: "bg-[#6FD3C2]", badge: "bg-[#6FD3C2]/10 text-[#6FD3C2] border-[#6FD3C2]/30" };
  }
  if (s === "interview") {
    return { dot: "bg-[#F7E78F]", badge: "bg-[#F7E78F]/10 text-[#F7E78F] border-[#F7E78F]/30" };
  }
  if (s === "interview completed") {
    return { dot: "bg-[#B9A0F3]", badge: "bg-[#B9A0F3]/10 text-[#B9A0F3] border-[#B9A0F3]/30" };
  }
  if (s === "offered") {
    return { dot: "bg-white", badge: "bg-white/20 text-white border-white/40" };
  }
  if (s === "working") {
    return { dot: "bg-[#86E3A0]", badge: "bg-[#86E3A0]/10 text-[#86E3A0] border-[#86E3A0]/30" };
  }
  if (s === "rejected") {
    return { dot: "bg-rose-400", badge: "bg-rose-400/10 text-rose-300 border-rose-400/25" };
  }
  if (s === "ghosted") {
    return { dot: "bg-zinc-500", badge: "border-dashed border-zinc-600 text-zinc-500 bg-transparent" };
  }
  return { dot: "bg-zinc-500", badge: "bg-white/5 text-zinc-400 border-white/10" };
}

// Shortcut for getting just the badge class
export function getStatusColor(status?: string | null): string {
  return getStatusColors(status).badge;
}

