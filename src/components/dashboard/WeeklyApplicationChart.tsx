"use client";

import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  usePlotArea,
} from "recharts";
import { MAX_WEEKS } from "@/lib/utils/ApplicationStats";

export type WeeklyPoint = {
  label: string; // shoptahar prothom din, jemon "Sep 15"
  range: string; // puro shoptah, jemon "Sep 15 – 21"
  count: number;
};

// Line, dot ar fill-er rong
const ACCENT = "#ffffff";
const SURFACE = "#1C1C1C";

const RANGES = [
  { label: "8 weeks", weeks: 8 },
  { label: "3 months", weeks: 13 },
  { label: "6 months", weeks: MAX_WEEKS },
];

// Shesh tarikh-er lekha jate plot-er bhitore dhore. Nahole Recharts shudhu ek ta tarikh dekhay
const RIGHT_PAD = 24;

const axisTick = { fill: "#71717a", fontSize: 12 };

function countLabel(count: number) {
  return `${count} application${count === 1 ? "" : "s"}`;
}

/* ---------------- Chart-er tukro gulo ---------------- */

// Line-er rong. Ei shoptah ekhono shesh hoy ni, tai shesh ongsho ta halka: nahole mone hoy
// application hothat kome geche.
function LineGradient({ points }: { points: number }) {
  const plot = usePlotArea();
  if (!plot) return null;

  const lastFullWeek = (points - 2) / (points - 1);

  return (
    <defs>
      {/* userSpaceOnUse: line ta ekdom shoja hole (shob shoptah soman) onno unit-e line dekha jay na */}
      <linearGradient
        id="volumeLine"
        gradientUnits="userSpaceOnUse"
        x1={plot.x}
        x2={plot.x + plot.width - RIGHT_PAD}
        y1={0}
        y2={0}
      >
        <stop offset={lastFullWeek} stopColor={ACCENT} />
        <stop offset={lastFullWeek} stopColor={ACCENT} stopOpacity={0.4} />
      </linearGradient>
    </defs>
  );
}

// Shudhu shesh point-e dot: "ekhon ekhane"
function CurrentWeekDot({
  cx,
  cy,
  index,
  last,
}: {
  cx?: number;
  cy?: number;
  index?: number;
  last: number;
}) {
  if (index !== last || cx == null || cy == null) return null;
  return (
    <g>
      <circle cx={cx} cy={cy} r={9} fill={ACCENT} fillOpacity={0.2} />
      <circle cx={cx} cy={cy} r={4} fill={ACCENT} stroke={SURFACE} strokeWidth={2} />
    </g>
  );
}

// Recharts-er Tooltip nijer type strict na, tai props-gulo loose rakhlam
function ChartTooltip({
  active,
  payload,
  currentLabel,
}: {
  active?: boolean;
  payload?: { payload: WeeklyPoint }[];
  currentLabel: string;
}) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;

  return (
    <div className="rounded-2xl border border-white/10 bg-[#1C1C1C] px-3.5 py-2.5 shadow-2xl shadow-black/50">
      <p className="flex items-center gap-2 text-[13px] font-semibold text-white">
        <span className="size-2 rounded-full" style={{ backgroundColor: ACCENT }} />
        {countLabel(point.count)}
      </p>
      <p className="mt-0.5 text-xs text-zinc-400">
        {point.label === currentLabel ? "This week so far" : point.range}
      </p>
    </div>
  );
}

function VolumeChart({ data }: { data: WeeklyPoint[] }) {
  const last = data.length - 1;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart
        accessibilityLayer={false}
        data={data}
        margin={{ top: 12, right: 0, left: 0, bottom: 0 }}
      >
        <defs>
          <linearGradient id="volumeFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={ACCENT} stopOpacity={0.18} />
            <stop offset="100%" stopColor={ACCENT} stopOpacity={0} />
          </linearGradient>
        </defs>
        <LineGradient points={data.length} />

        <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.05)" />
        <XAxis
          dataKey="label"
          padding={{ right: RIGHT_PAD }}
          tick={axisTick}
          tickMargin={10}
          minTickGap={16}
          interval="equidistantPreserveEnd"
          axisLine={false}
          tickLine={false}
        />
        {/* Shongkha gulo bame lege thake, tai heading-er sathe ek line-e */}
        <YAxis
          allowDecimals={false}
          tickCount={4}
          tick={{ ...axisTick, textAnchor: "start" }}
          tickSize={0}
          tickMargin={32}
          width={32}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          offset={16}
          cursor={{ stroke: "rgba(255,255,255,0.16)" }}
          content={<ChartTooltip currentLabel={data[last].label} />}
        />
        <Area
          type="monotone"
          dataKey="count"
          stroke="url(#volumeLine)"
          strokeWidth={2}
          strokeLinecap="round"
          fill="url(#volumeFill)"
          fillOpacity={1}
          animationDuration={600}
          animationEasing="ease-out"
          dot={(props) => <CurrentWeekDot key={props.index} {...props} last={last} />}
          activeDot={{ r: 5, fill: ACCENT, stroke: SURFACE, strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/* ---------------- Panel ---------------- */

// 8 weeks / 3 months / 6 months. Details page-er tab-er moto, kintu thumb ta halka,
// karon eta chart-er choto ekta option, page-er mul kaj na
function RangeSwitch({ value, onChange }: { value: number; onChange: (weeks: number) => void }) {
  const activeIndex = RANGES.findIndex((range) => range.weeks === value);

  return (
    <div
      role="group"
      aria-label="Time range"
      className="relative grid w-full shrink-0 grid-cols-3 rounded-full bg-white/6 p-1 @md:w-60"
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-full bg-white/12 transition-transform duration-300 ease-out motion-reduce:transition-none"
        style={{ transform: `translateX(${activeIndex * 100}%)` }}
      />
      {RANGES.map((range) => (
        <button
          key={range.weeks}
          type="button"
          aria-pressed={range.weeks === value}
          onClick={() => onChange(range.weeks)}
          className={`relative h-8 cursor-pointer rounded-full text-[13px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:outline-none @md:h-7 ${
            range.weeks === value ? "text-white" : "text-zinc-500 hover:text-zinc-200"
          }`}
        >
          {range.label}
        </button>
      ))}
    </div>
  );
}

// data-te MAX_WEEKS ta shoptah thake, range onujayi shesh-er koyta dekhay
export function WeeklyApplicationsChart({
  data,
  className = "",
}: {
  data: WeeklyPoint[];
  className?: string;
}) {
  const [weeks, setWeeks] = useState(RANGES[0].weeks);

  const visible = data.slice(-weeks);
  const total = visible.reduce((sum, point) => sum + point.count, 0);
  const perWeek = Math.round(total / visible.length);

  return (
    <section
      className={`@container flex min-w-0 flex-col rounded-[28px] border border-white/10 bg-[#1C1C1C] p-5 sm:p-6 ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-4">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-white">Application volume</h2>
          <p aria-live="polite" className="mt-0.5 text-[13px] text-zinc-500">
            {countLabel(total)}
            {perWeek > 0 && `, about ${perWeek} a week`}
          </p>
        </div>
        <RangeSwitch value={weeks} onChange={setWeeks} />
      </div>

      {/* Chart ta panel-er baki jayga-tuku ney; absolute na dile chart-er nijer height
          panel-ke ar choto hote dey na */}
      <div className="relative mt-5 min-h-56 flex-1">
        {total === 0 ? (
          <p className="absolute inset-0 flex items-center justify-center text-center text-[13px] text-zinc-500">
            {data.some((point) => point.count > 0)
              ? "No applications in this period. Try a longer one."
              : "New applications will show up here."}
          </p>
        ) : (
          <div
            role="img"
            aria-label={`Applications per week. ${visible.map((p) => `${p.range}: ${p.count}`).join(", ")}`}
            className="absolute inset-0"
          >
            <VolumeChart data={visible} />
          </div>
        )}
      </div>
    </section>
  );
}
