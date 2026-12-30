"use client";

import { useState } from "react";
import { ChevronRight } from "@gravity-ui/icons";
import { getStatusColors } from "@/lib/utils/formatters";
import Reveal from "./Reveal";
import Card from "./ShowcaseCard";

// Dashboard home-er duita panel-er chobi: "Needs follow-up" (HomePanels.tsx) ar
// calendar (ApplicationCalender.tsx). Ashol panel gulo import kori na: ogulo browser-er
// code ane, ar login chara dekha jay na emon page-e link kore.
// Okhane design bodlale ekhaneo bodlate hobe. Shob data banano.

/* ---------------- Sample data ---------------- */

// Dashboard-er moto: kom din-er gulo age. 14 din-er niche kichu thake na
// (homeLists.ts-er FOLLOW_UP_AFTER_DAYS).
const FOLLOW_UPS = [
  { company: "Northwind Studio", position: "Frontend Developer", days: 14 },
  { company: "Cedar Analytics", position: "React Developer", days: 16 },
  { company: "Brightline", position: "Software Engineer", days: 19 },
  { company: "Papertrail Books", position: "Web Developer", days: 23 },
  { company: "Field & Finch", position: "UI Developer", days: 27 },
  { company: "Oakridge", position: "Full-stack Developer", days: 31 },
];

// Ekta puro mash, bochor chara, jate lekha ta purono na hoy. 1 tarikh Thursday.
const MONTH = { name: "October", short: "Oct", days: 31, blanksBefore: 3 };

// Kon tarikh-e koyta application
const COUNTS: Record<number, number> = {
  1: 1, 2: 2,
  5: 2, 6: 1, 7: 3, 9: 1,
  12: 1, 13: 4, 15: 2, 16: 1,
  19: 3, 20: 5, 21: 2, 23: 1, 24: 1,
  26: 2, 28: 4, 29: 1, 30: 3,
};
const TOTAL = Object.values(COUNTS).reduce((sum, count) => sum + count, 0);
const MAX = Math.max(...Object.values(COUNTS));

// Kon din kothay apply kora, tarikh-er upor mouse rakhle dekhay. 13 ta (prime), tai
// ek din-e eki nam dubar ashe na.
const COMPANIES = [
  "Harbor Labs", "Northwind Studio", "Cedar Analytics", "Lumen & Pine", "Kestrel Data",
  "Papertrail Books", "Bluefin Apps", "Maple & Moss", "Quarry Health", "Field & Finch",
  "Tidewater Labs", "Oakridge", "Copperleaf",
];
const STATUSES = ["applied", "interview", "applied", "second-phase", "rejected", "re-applied", "applied"];

function applicationsOn(date: number) {
  return Array.from({ length: COUNTS[date] ?? 0 }, (_, k) => ({
    company: COMPANIES[(date * 5 + k * 3) % COMPANIES.length],
    status: STATUSES[(date + k * 2) % STATUSES.length],
  }));
}

// Mash-er niche tin ta hishab
const BUSIEST_DAY = Number(Object.entries(COUNTS).sort(([, a], [, b]) => b - a)[0][0]);
const WEEKS = Math.ceil((MONTH.blanksBefore + MONTH.days) / 7);

const MONTH_STATS = [
  { label: "Active days", value: String(Object.keys(COUNTS).length) },
  { label: "Busiest day", value: `${MONTH.short} ${BUSIEST_DAY}` },
  { label: "Per week", value: String(Math.round(TOTAL / WEEKS)) },
];

// Hero-r duita rong: card-er title ar tab-er hover
const PURPLE = "#B9A0F3";
const YELLOW = "#F7E78F";

// Duita panel-i dashboard home-e
const DASHBOARD_HOME = "/dashboard/home";

function countLabel(count: number) {
  return `${count} application${count === 1 ? "" : "s"}`;
}

/* ---------------- Needs follow-up ---------------- */

function FollowUpCard() {
  const [selected, setSelected] = useState<string | null>(null);
  const picked = FOLLOW_UPS.find((item) => item.company === selected);

  return (
    <Card
      eyebrow="When a company goes quiet"
      title="Needs follow-up"
      count={FOLLOW_UPS.length}
      accent={PURPLE}
      note={
        picked
          ? `${picked.company} has not replied in ${picked.days} days. Time for a short follow-up.`
          : "Applications with no reply for two weeks or more, the longest wait at the bottom."
      }
      noteActive={!!picked}
      cta={{ href: DASHBOARD_HOME, label: "Open your follow-ups" }}
      onClear={() => setSelected(null)}
    >
      {/* Patla line diye alada kora list, card-er nich-e lege thake */}
      <ul className="mt-auto -mb-4 pt-10">
        {FOLLOW_UPS.map(({ company, position, days }) => {
          const isSelected = company === selected;
          return (
            <li key={company} className="border-t border-white/8">
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={(event) => {
                  event.stopPropagation();
                  setSelected(isSelected ? null : company);
                }}
                className="group/row -mx-2 flex w-[calc(100%+1rem)] cursor-pointer items-center justify-between gap-4 rounded-xl px-2 py-4 text-left text-sm leading-6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white/40 sm:text-base"
              >
                {/* Chowra card-e ek line-e, shoru card-e position ta niche (na hole kete jay) */}
                <span className="min-w-0 lg:truncate">
                  <span
                    className={`block truncate transition-colors duration-200 lg:inline ${
                      isSelected ? "text-white" : "text-zinc-200 group-hover/row:text-white"
                    }`}
                  >
                    {company}
                  </span>
                  <span className="block truncate text-[13px] leading-5 text-zinc-500 lg:ml-2 lg:inline lg:text-base lg:leading-6">
                    {position}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-1.5 tabular-nums">
                  <span
                    className={`transition-colors duration-200 ${
                      isSelected ? "text-white" : "text-[#A6A6A6] group-hover/row:text-white"
                    }`}
                  >
                    {days} days
                  </span>
                  {/* Mouse rakhle ba select korle tir ta pash theke ashe */}
                  <ChevronRight
                    aria-hidden="true"
                    className={`size-3.5 text-zinc-400 transition-[opacity,translate] duration-200 ease-out ${
                      isSelected
                        ? "translate-x-0 opacity-100"
                        : "-translate-x-1 opacity-0 group-hover/row:translate-x-0 group-hover/row:opacity-100 group-focus-visible/row:translate-x-0 group-focus-visible/row:opacity-100"
                    }`}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/* ---------------- Calendar ---------------- */

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// Dashboard-er rong: holud (kom) theke purple (beshi)
const LOW = "#f7e78f";
const HIGH = "#b9a0f3";

const dayCircle =
  "flex aspect-square w-full max-w-10 items-center justify-center rounded-full text-[13px]";

// Tarikh-er upor choto card: shei din kothay kothay apply kora. Card ta faka thake,
// detail shudhu dorkar holei ashe.
function DayPopover({ date, cell }: { date: number; cell: number }) {
  const apps = applicationsOn(date);
  const visible = apps.slice(0, 3);
  const more = apps.length - visible.length;

  // Dui pasher column-e bhitorer dike, prothom row-e niche, jate card-er baire na jay
  const column = cell % 7;
  const x = column < 2 ? "left-0" : column > 4 ? "right-0" : "left-1/2 -translate-x-1/2";
  const y = cell < 7 ? "top-full mt-2" : "bottom-full mb-2";

  return (
    <span
      aria-hidden="true"
      className={`tab-panel-in pointer-events-none absolute z-20 w-56 rounded-2xl border border-white/10 bg-[#262626] p-3.5 text-left shadow-2xl shadow-black/60 ${x} ${y}`}
    >
      <span className="flex items-baseline justify-between gap-3 text-xs">
        <span className="font-semibold text-white">
          {MONTH.short} {date}
        </span>
        <span className="text-zinc-400">{countLabel(apps.length)}</span>
      </span>
      <span className="mt-2.5 flex flex-col gap-2 border-t border-white/8 pt-2.5">
        {visible.map(({ company, status }) => (
          <span key={company} className="flex items-center gap-2 text-[13px]">
            <span className={`size-1.5 shrink-0 rounded-full ${getStatusColors(status).dot}`} />
            <span className="min-w-0 flex-1 truncate text-zinc-100">{company}</span>
            <span className="shrink-0 text-xs text-zinc-500 capitalize">{status}</span>
          </span>
        ))}
        {more > 0 && <span className="pl-3.5 text-xs text-zinc-500">+{more} more</span>}
      </span>
    </span>
  );
}

function CalendarCard() {
  // selected: click/tap kora tarikh. hovered: mouse je tarikh-er upor.
  // Popover ta hovered-e, na thakle selected-e dekhay.
  const [selected, setSelected] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const shown = hovered ?? selected;

  return (
    <Card
      eyebrow="Every application, by day"
      title={MONTH.name}
      accent={YELLOW}
      note={`${countLabel(TOTAL)} this month. Hover or tap a day to see where you applied.`}
      cta={{ href: DASHBOARD_HOME, label: "Open your calendar" }}
      onClear={() => setSelected(null)}
      aside={
        <div aria-hidden="true" className="flex shrink-0 items-center gap-2 text-xs text-zinc-500">
          <span>Less</span>
          <span
            className="h-1.5 w-10 rounded-full"
            style={{ background: `linear-gradient(90deg, ${LOW}, ${HIGH})` }}
          />
          <span>More</span>
        </div>
      }
    >
      <div className="mt-8 grid flex-1 grid-cols-7 content-between justify-items-center gap-1.5">
        {DAY_LABELS.map((label) => (
          <span key={label} className="pb-1 text-xs text-zinc-500">
            {label}
          </span>
        ))}

        {Array.from({ length: MONTH.days }, (_, i) => {
          const date = i + 1;
          const count = COUNTS[date];
          const gridColumnStart = i === 0 ? MONTH.blanksBefore + 1 : undefined;

          if (!count) {
            return (
              <span key={date} style={{ gridColumnStart }} className={`${dayCircle} text-zinc-500`}>
                {date}
              </span>
            );
          }

          const isSelected = date === selected;
          return (
            <div key={date} style={{ gridColumnStart }} className="relative flex w-full justify-center">
              <button
                type="button"
                aria-pressed={isSelected}
                aria-label={`${MONTH.name} ${date}, ${countLabel(count)}`}
                onClick={(event) => {
                  event.stopPropagation();
                  setSelected(isSelected ? null : date);
                }}
                onPointerEnter={(event) => {
                  // Touch-e hover nai, tap-ei select hoy
                  if (event.pointerType !== "touch") setHovered(date);
                }}
                onPointerLeave={() => setHovered(null)}
                style={{ backgroundColor: `color-mix(in srgb, ${HIGH} ${(count / MAX) * 100}%, ${LOW})` }}
                className={`${dayCircle} cursor-pointer font-semibold text-[#141414] outline-2 outline-offset-2 transition-[scale,outline-color] duration-150 ease-out hover:scale-110 focus-visible:outline-white/60 active:scale-95 ${
                  isSelected ? "outline-white" : "outline-transparent"
                }`}
              >
                {date}
              </button>

              {shown === date && <DayPopover key={date} date={date} cell={MONTH.blanksBefore + i} />}
            </div>
          );
        })}
      </div>

      {/* Mash-er hishab: boro number, nicher choto lekha */}
      <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-white/8 pt-5">
        {MONTH_STATS.map(({ label, value }) => (
          <div key={label} className="flex min-w-0 flex-col-reverse">
            <dt className="mt-0.5 truncate text-xs text-zinc-500">{label}</dt>
            <dd className="truncate text-xl font-semibold tracking-tight tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

/* ---------------- Section ---------------- */

export default function DashboardPreview() {
  return (
    // Nicher padding-e tab-er 90px dhora
    <section id="dashboard" className="mx-auto w-full max-w-294 px-6 pt-20 pb-42.5 text-white lg:pt-28 lg:pb-50.5">
      <h2 className="text-xs leading-7 font-semibold tracking-[0.14em] text-[#8a8a8a] uppercase">
        Dashboard
      </h2>

      <Reveal className="mt-8 md:mt-18.25">
        {/* Phone-e ekta-r niche arekta: majhe tab (90px) + 48px faka */}
        <div className="grid gap-y-34.5 md:grid-cols-2 md:gap-8">
          <FollowUpCard />
          <CalendarCard />
        </div>
      </Reveal>
    </section>
  );
}
