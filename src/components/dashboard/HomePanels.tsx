"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { formatDate } from "@/lib/utils/formatters";
import {
  HomeApplication,
  ProgressItem,
  daysBetween,
  getFollowUps,
  getUpcoming,
  toDateKey,
} from "@/lib/utils/homeLists";

// Ekta list-e shobcheye beshi koyta row. Boro screen-e panel-e joto gulo puro row dhore
// toto guloi dekhay (globals.css-er fit-rows), choto screen-e 4 ta.
const MAX_ROWS = 8;

/* ---------------- Aj-ker tarikh ---------------- */

const neverChanges = () => () => {};

// Server-er ghori ar user-er ghori alada hote pare (raat 2 tay Dhaka-te notun din, server-e na).
// Tai prothome server-er tarikh diye render hoy, tarpor browser nijer tarikh boshay.
function useToday(serverToday: string) {
  return useSyncExternalStore(
    neverChanges,
    () => toDateKey(new Date()),
    () => serverToday,
  );
}

function dayLabel(date: string, today: string) {
  const days = daysBetween(today, date);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  // Ei bochor hole bochor lekha lage na: "Dec 9"
  const label = formatDate(date);
  return date.slice(0, 4) === today.slice(0, 4) ? label.replace(/, \d{4}$/, "") : label;
}

/* ---------------- Panel ar list ---------------- */

// Title-er pashe shongkha: Applications page-er title-er moto
function Panel({
  title,
  count,
  className = "",
  children,
}: {
  title: string;
  count?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={`flex min-w-0 flex-col rounded-[28px] border border-white/10 bg-[#1C1C1C] p-5 sm:p-6 ${className}`}
    >
      <h2 className="text-base font-semibold tracking-tight text-white">
        {title}
        {!!count && (
          <>
            {" "}
            <span className="ml-0.5 font-normal text-zinc-500 tabular-nums">{count}</span>
          </>
        )}
      </h2>
      {children}
    </section>
  );
}

function EmptyNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="m-auto max-w-64 py-8 text-center text-[13px] text-balance text-zinc-500">
      {children}
    </p>
  );
}

// Boro screen-e list ta panel-er baki jayga-tuku ney. absolute na dile list-er lomba
// panel-ke (ar puro page-ke) boro kore dito.
function PanelList({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative -mx-3 mt-3 -mb-2 flex-1">
      <ul className="fit-rows @max-4xl:[&>li:nth-child(n+5)]:hidden @4xl:absolute @4xl:inset-0 @4xl:[container-type:size]">
        {children}
      </ul>
    </div>
  );
}

// Ekta application: bame company, dane tarikh ba koto din. Click korle details page.
// Height 52px, globals.css-er fit-rows ei mapei hishab kore.
function ApplicationRow({
  app,
  detail,
  value,
  subValue,
}: {
  app: HomeApplication;
  detail: string;
  value: string;
  subValue?: string | null;
}) {
  return (
    <li>
      <Link
        href={`/dashboard/applications/${app._id}`}
        className="flex h-13 items-center justify-between gap-4 rounded-2xl px-3 transition-colors hover:bg-white/4 focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:outline-none focus-visible:ring-inset"
      >
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-white">{app.companyName}</span>
          <span className="block truncate text-[13px] text-zinc-500">{detail}</span>
        </span>
        <span className="shrink-0 text-right text-[13px] tabular-nums">
          <span className="block text-zinc-300">{value}</span>
          {subValue && <span className="block text-zinc-500">{subValue}</span>}
        </span>
      </Link>
    </li>
  );
}

/* ---------------- Upcoming ---------------- */

export function UpcomingPanel({
  applications,
  serverToday,
  className,
}: {
  applications: HomeApplication[];
  serverToday: string;
  className?: string;
}) {
  const today = useToday(serverToday);
  const items = getUpcoming(applications, today);

  return (
    <Panel title="Upcoming" count={items.length} className={className}>
      {items.length === 0 ? (
        <EmptyNote>Add an interview or follow-up date to an application to see it here.</EmptyNote>
      ) : (
        <PanelList>
          {items.slice(0, MAX_ROWS).map(({ app, date, time, kind }) => (
            <ApplicationRow
              key={app._id}
              app={app}
              detail={app.position ? `${kind}, ${app.position}` : kind}
              value={dayLabel(date, today)}
              subValue={time}
            />
          ))}
        </PanelList>
      )}
    </Panel>
  );
}

/* ---------------- Needs follow-up ---------------- */

export function FollowUpPanel({
  applications,
  serverToday,
  className,
}: {
  applications: HomeApplication[];
  serverToday: string;
  className?: string;
}) {
  const today = useToday(serverToday);
  const items = getFollowUps(applications, today);

  return (
    <Panel title="Needs follow-up" count={items.length} className={className}>
      {items.length === 0 ? (
        <EmptyNote>Applications with no reply for 2 weeks will show up here.</EmptyNote>
      ) : (
        <PanelList>
          {items.slice(0, MAX_ROWS).map(({ app, days }) => (
            <ApplicationRow
              key={app._id}
              app={app}
              detail={app.position || "No position added"}
              value={`${days} days ago`}
            />
          ))}
        </PanelList>
      )}
    </Panel>
  );
}

/* ---------------- Progress ---------------- */

// Bar ta shob application-er koto ongsho
export function ProgressPanel({
  items,
  total,
  className,
}: {
  items: ProgressItem[];
  total: number;
  className?: string;
}) {
  return (
    <Panel title="Progress" className={className}>
      {total === 0 ? (
        <EmptyNote>See how far your applications have got.</EmptyNote>
      ) : (
        <ul className="mt-5 flex max-h-64 flex-1 flex-col justify-between gap-4">
          {items.map(({ label, count }) => (
            <li key={label}>
              <div className="flex items-baseline justify-between gap-4 text-sm">
                <span className="truncate text-zinc-400">{label}</span>
                <span className="font-medium text-white tabular-nums">{count}</span>
              </div>
              <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/6">
                <div
                  className="h-full rounded-full bg-zinc-200"
                  style={{ width: `${(count / total) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
