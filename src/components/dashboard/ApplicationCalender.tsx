"use client";

import { useState } from "react";
import {
  ApplicationRow,
  DayCell,
  buildMonthCalendarData,
} from "@/lib/utils/ApplicationStats";

/* ------------------------------------------------------------------ */
/* Color scale: F7E78F (yellow, few) → B9A0F3 (purple, many)          */
/* ------------------------------------------------------------------ */
const LOW = { r: 0xf7, g: 0xe7, b: 0x8f };
const HIGH = { r: 0xb9, g: 0xa0, b: 0xf3 };

function mixColor(ratio: number): string {
  const r = Math.round(LOW.r + (HIGH.r - LOW.r) * ratio);
  const g = Math.round(LOW.g + (HIGH.g - LOW.g) * ratio);
  const b = Math.round(LOW.b + (HIGH.b - LOW.b) * ratio);
  return `rgb(${r},${g},${b})`;
}

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */
export function ApplicationCalendar({
  applications,
}: {
  applications: ApplicationRow[];
}) {
  const [reference, setReference] = useState(() => new Date());
  // Tracks which date cell is "tapped" on touch devices — "YYYY-MM-DD" | null
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const { monthLabel, weeks, maxCount } = buildMonthCalendarData(
    applications,
    reference,
  );

  // Always render exactly 6 rows so height never shifts between months
  const TOTAL_ROWS = 6;
  const makeBlankRow = (): DayCell[] =>
    Array.from({ length: 7 }, () => ({ date: 0, isCurrentMonth: false, count: 0 }));
  const paddedWeeks: DayCell[][] = [
    ...weeks,
    ...Array.from({ length: Math.max(0, TOTAL_ROWS - weeks.length) }, makeBlankRow),
  ].slice(0, TOTAL_ROWS);

  // Total applications for the currently viewed month
  const monthTotal = weeks
    .flatMap((week) => week)
    .filter((cell) => cell.isCurrentMonth)
    .reduce((sum, cell) => sum + cell.count, 0);

  function prevMonth() {
    setActiveKey(null);
    setReference((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  }
  function nextMonth() {
    setActiveKey(null);
    setReference((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  }

  const today = new Date();
  const todayYear = today.getFullYear();
  const todayMonth = today.getMonth();
  const todayDate = today.getDate();
  const refYear = reference.getFullYear();
  const refMonth = reference.getMonth();

  // Friendly label for the active cell (mobile info bar)
  const activeDateLabel = (() => {
    if (!activeKey) return null;
    const [y, m, d] = activeKey.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
    });
  })();

  // Count for the active cell
  const activeCount = (() => {
    if (!activeKey) return 0;
    const [, , d] = activeKey.split("-").map(Number);
    for (const week of weeks) {
      for (const cell of week) {
        if (cell.isCurrentMonth && cell.date === d) return cell.count;
      }
    }
    return 0;
  })();

  return (
    // Clicking the card background (outside a cell) clears the active selection
    <div
      className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 select-none [-webkit-tap-highlight-color:transparent]"
      onClick={() => setActiveKey(null)}
    >
      {/* Card header */}
      <div>
        <h2 className="text-base font-semibold text-white">
          Application Calendar
        </h2>
        <p className="mt-0.5 text-xs text-zinc-500">
          Hover a date to see count.{" "}
          <span className="md:hidden">Tap a colored date on mobile.</span>
        </p>
      </div>

      {/* Month navigation */}
      <div className="mt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); prevMonth(); }}
          aria-label="Previous month"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ChevronLeftIcon />
        </button>

        <div className="flex flex-col items-center gap-0.5">
          <span className="text-sm font-semibold text-white">{monthLabel}</span>
          {monthTotal > 0 ? (
            <span className="text-[10px] font-medium text-zinc-500">
              {monthTotal} application{monthTotal !== 1 ? "s" : ""}
            </span>
          ) : (
            <span className="text-[10px] text-zinc-700">No applications</span>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); nextMonth(); }}
          aria-label="Next month"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ChevronRightIcon />
        </button>
      </div>

      {/* Calendar grid */}
      <div className="mt-3">
        {/* Day-of-week header */}
        <div className="mb-1.5 grid grid-cols-7">
          {DAY_LABELS.map((d) => (
            <div
              key={d}
              className="text-center text-[10px] font-medium uppercase tracking-wide text-zinc-600"
            >
              {d}
            </div>
          ))}
        </div>

        {/* Fixed 6-row grid — height never changes between months */}
        <div className="grid grid-rows-6 gap-1">
          {paddedWeeks.map((week, wi) => (
            <div key={wi} className="grid grid-cols-7 gap-1">
              {week.map((cell, ci) => {
                if (!cell.isCurrentMonth) {
                  return (
                    <div
                      key={ci}
                      className="h-10 rounded-md"
                      aria-hidden="true"
                    />
                  );
                }

                const isToday =
                  refYear === todayYear &&
                  refMonth === todayMonth &&
                  cell.date === todayDate;

                const ratio = maxCount > 0 ? cell.count / maxCount : 0;
                const hasApps = cell.count > 0;

                // Build this cell's unique date key
                const cellKey = `${refYear}-${String(refMonth + 1).padStart(2, "0")}-${String(cell.date).padStart(2, "0")}`;
                const isActive = activeKey === cellKey;

                return (
                  <div
                    key={ci}
                    className="group relative h-10 select-none [-webkit-tap-highlight-color:transparent]"
                    onClick={(e) => {
                      e.stopPropagation(); // prevent card-level dismiss from firing
                      if (hasApps) setActiveKey(isActive ? null : cellKey);
                    }}
                  >
                    <div
                      className={[
                        "flex h-full w-full items-center justify-center rounded-md text-[11px] font-medium transition-all duration-150 md:group-hover:scale-110",
                        isActive && "scale-105 ring-2 ring-white/60",
                        hasApps
                          ? "cursor-pointer text-[#141414]"
                          : isToday
                            ? "bg-white/15 text-white ring-1 ring-white/30"
                            : "bg-white/[0.04] text-zinc-600 md:hover:bg-white/10 md:hover:text-zinc-400",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      style={
                        hasApps
                          ? { backgroundColor: mixColor(ratio) }
                          : undefined
                      }
                    >
                      {cell.date}
                    </div>

                    {/* Tooltip — desktop hover only (mobile uses dedicated bottom info bar) */}
                    {hasApps && (
                      <div
                        className={[
                          "pointer-events-none absolute left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/10 bg-[#1c1c1c] px-2 py-1 text-[11px] font-medium text-white shadow-xl transition-opacity duration-150 hidden md:block opacity-0 md:group-hover:opacity-100",
                          wi === 0 ? "top-full mt-1.5" : "bottom-full mb-1.5",
                        ].join(" ")}
                        role="tooltip"
                      >
                        {cell.count} application{cell.count !== 1 ? "s" : ""}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Mobile info bar — slides in when a date is tapped, hidden on md+ */}
      <div
        className={[
          "overflow-hidden rounded-xl border border-white/10 bg-white/[0.06] px-3 transition-all duration-200 md:hidden",
          activeKey && activeCount > 0
            ? "mt-3 max-h-14 py-2 opacity-100"
            : "max-h-0 border-transparent py-0 opacity-0",
        ].join(" ")}
        aria-live="polite"
        aria-atomic="true"
      >
        <p className="text-xs text-zinc-300">
          <span className="font-semibold text-white">{activeDateLabel}</span>
          {" — "}
          <span
            className="font-semibold"
            style={{ color: mixColor(activeCount / Math.max(1, maxCount)) }}
          >
            {activeCount} application{activeCount !== 1 ? "s" : ""}
          </span>
        </p>
      </div>

      {/* Legend */}
      <div className="mt-3 flex items-center justify-end gap-2 text-[10px] text-zinc-600">
        <span>Less</span>
        <span
          className="h-2.5 w-16 rounded-full"
          style={{
            background: `linear-gradient(90deg, ${mixColor(0)}, ${mixColor(1)})`,
          }}
        />
        <span>More</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tiny icons                                                          */
/* ------------------------------------------------------------------ */
function ChevronLeftIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}