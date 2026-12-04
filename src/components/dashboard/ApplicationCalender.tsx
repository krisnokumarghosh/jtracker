"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "@gravity-ui/icons";
import { ApplicationRow, buildMonthCalendarData } from "@/lib/utils/ApplicationStats";

/* ---------------- Color scale: yellow (kom) → purple (beshi) ---------------- */

const LOW = { r: 0xf7, g: 0xe7, b: 0x8f };
const HIGH = { r: 0xb9, g: 0xa0, b: 0xf3 };

function mixColor(ratio: number): string {
  const r = Math.round(LOW.r + (HIGH.r - LOW.r) * ratio);
  const g = Math.round(LOW.g + (HIGH.g - LOW.g) * ratio);
  const b = Math.round(LOW.b + (HIGH.b - LOW.b) * ratio);
  return `rgb(${r},${g},${b})`;
}

/* ---------------- Styles & helpers ---------------- */

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// Shob mashe 6 ta row thake, tai mash bodlale panel-er height lafay na
const TOTAL_CELLS = 6 * 7;

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40";

const navButton = `flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/6 text-zinc-300 transition-colors hover:bg-white/10 hover:text-white ${focusRing}`;

// @4xl-e ektu choto, jate nicher row-er panel gulo screen-e dhore
const dayCircle =
  "flex aspect-square w-full max-w-10 @4xl:max-w-8 items-center justify-center rounded-full text-[13px]";

function countLabel(count: number) {
  return `${count} application${count === 1 ? "" : "s"}`;
}

/* ---------------- Component ---------------- */

export function ApplicationCalendar({
  applications,
  className = "",
}: {
  applications: ApplicationRow[];
  className?: string;
}) {
  const [reference, setReference] = useState(() => new Date());
  // Je tarikh-e click/tap kora hoyeche (1-31), header-e tar count dekhay
  const [selected, setSelected] = useState<number | null>(null);

  const { monthLabel, weeks, maxCount } = buildMonthCalendarData(applications, reference);
  const days = weeks.flat();
  const monthTotal = days.reduce((sum, day) => sum + day.count, 0);
  const selectedDay = days.find((day) => day.isCurrentMonth && day.date === selected);

  const month = reference.toLocaleDateString("en-US", { month: "long" });
  const today = new Date();
  const isThisMonth =
    reference.getFullYear() === today.getFullYear() && reference.getMonth() === today.getMonth();

  function changeMonth(step: number) {
    setSelected(null);
    setReference((d) => new Date(d.getFullYear(), d.getMonth() + step, 1));
  }

  return (
    // Tarikh-er baire click korle selection chole jay
    <section
      aria-label="Application calendar"
      onClick={() => setSelected(null)}
      className={`flex min-w-0 flex-col rounded-[28px] border border-white/10 bg-[#1C1C1C] p-5 select-none sm:p-6 ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div aria-live="polite" className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight text-white">{monthLabel}</h2>
          <p className={`mt-0.5 text-[13px] ${selectedDay ? "text-zinc-200" : "text-zinc-500"}`}>
            {selectedDay
              ? `${countLabel(selectedDay.count)} on ${month} ${selectedDay.date}`
              : countLabel(monthTotal)}
          </p>
        </div>
        <div className="flex shrink-0 gap-1.5">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            aria-label="Previous month"
            className={navButton}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => changeMonth(1)}
            aria-label="Next month"
            className={navButton}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* gap-1.5: phone-e gol gulo puro column jure thake, gap na dile ekta arektar gaye lege jay */}
      <div className="mt-5 grid flex-1 grid-cols-7 content-between justify-items-center gap-1.5 @4xl:gap-y-1">
        {DAY_LABELS.map((label) => (
          <span key={label} className="pb-1 text-xs text-zinc-500">
            {label}
          </span>
        ))}

        {Array.from({ length: TOTAL_CELLS }, (_, i) => {
          const day = days[i];
          if (!day?.isCurrentMonth) {
            return <span key={i} aria-hidden="true" className={dayCircle} />;
          }

          const isToday = isThisMonth && day.date === today.getDate();

          if (day.count === 0) {
            return (
              <span
                key={i}
                aria-current={isToday ? "date" : undefined}
                className={`${dayCircle} ${
                  isToday ? "font-semibold text-white ring-1 ring-white/40 ring-inset" : "text-zinc-500"
                }`}
              >
                {day.date}
              </span>
            );
          }

          const isSelected = day.date === selected;

          // Dui pasher column-e tooltip bhitorer dike thake, jate panel-er baire na jay
          const column = i % 7;
          const tooltipX =
            column === 0 ? "left-0" : column === 6 ? "right-0" : "left-1/2 -translate-x-1/2";

          return (
            <div key={i} className="group relative flex w-full justify-center">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelected(isSelected ? null : day.date);
                }}
                aria-pressed={isSelected}
                aria-current={isToday ? "date" : undefined}
                aria-label={`${month} ${day.date}, ${countLabel(day.count)}`}
                style={{ backgroundColor: mixColor(day.count / maxCount) }}
                className={`${dayCircle} cursor-pointer font-semibold text-[#141414] ring-offset-2 ring-offset-[#1C1C1C] transition-shadow focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none ${
                  isSelected ? "ring-2 ring-white" : isToday ? "ring-1 ring-white/40" : ""
                }`}
              >
                {day.date}
              </button>

              {/* Mouse/keyboard-er jonno tooltip. Touch-e header-er lekha-i kaj kore */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute z-10 hidden rounded-full border border-white/10 bg-[#1C1C1C] px-3 py-1.5 text-xs font-medium whitespace-nowrap text-white shadow-xl group-has-focus-visible:block md:group-hover:block ${tooltipX} ${
                  i < 7 ? "top-full mt-2" : "bottom-full mb-2"
                }`}
              >
                {countLabel(day.count)}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-end gap-2 text-xs text-zinc-500">
        <span>Less</span>
        <span
          className="h-1.5 w-14 rounded-full"
          style={{ background: `linear-gradient(90deg, ${mixColor(0)}, ${mixColor(1)})` }}
        />
        <span>More</span>
      </div>
    </section>
  );
}
