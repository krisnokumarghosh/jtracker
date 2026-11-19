"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type WeeklyPoint = {
  label: string; // jemon "Sep 15"
  count: number;
};

// Recharts-er Tooltip nijer type strict na, tai props-gulo loose rakhlam
function ChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { value: number }[];
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-white/10 bg-[#1c1c1c] px-3 py-2 text-xs text-white shadow-xl">
      {payload[0].value} application{payload[0].value === 1 ? "" : "s"}
    </div>
  );
}

function ChartOnly({ data }: { data: WeeklyPoint[] }) {
  return (
    <div className="w-full focus:outline-none focus-visible:outline-none **:focus:outline-none [&_.recharts-surface]:outline-none [&_.recharts-wrapper]:outline-none">
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart
          accessibilityLayer={false}
          data={data}
          margin={{ top: 8, right: 20, left: 0, bottom: 0 }}
          style={{ outline: "none" }}
        >
        <defs>
          <linearGradient id="applicationVolumeFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid horizontal vertical={false} strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
        <XAxis
          dataKey="label"
          tick={{ fill: "#71717a", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          allowDecimals={false}
          orientation="left"
          tick={{ fill: "#71717a", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickMargin={6}
          width={36}
        />
        <Tooltip cursor={{ stroke: "rgba(255,255,255,0.2)" }} content={<ChartTooltip />} />
        <Area
          type="monotone"
          dataKey="count"
          stroke="#ffffff"
          strokeWidth={2}
          fill="url(#applicationVolumeFill)"
          dot={false}
          activeDot={{ r: 4, fill: "#ffffff", stroke: "#141414", strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
    </div>
  );
}

// Card + header (title/subtitle/total) + chart (ba empty-state) — shob ekhane-i
export function WeeklyApplicationsChart({ data }: { data: WeeklyPoint[] }) {
  const total = data.reduce((sum, point) => sum + point.count, 0);
  const isEmpty = total === 0;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/3 p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-white">Application Volume</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Weekly application cadence over the last 8 weeks.
          </p>
        </div>
        <span className="shrink-0 whitespace-nowrap text-sm tabular-nums text-zinc-400">
          {total} total
        </span>
      </div>

      {isEmpty ? (
        <p className="mt-8 pb-8 text-center text-sm text-zinc-500">
          No applications yet. Add one to see your weekly trend here.
        </p>
      ) : (
        <div className="mt-4">
          <ChartOnly data={data} />
        </div>
      )}
    </div>
  );
}