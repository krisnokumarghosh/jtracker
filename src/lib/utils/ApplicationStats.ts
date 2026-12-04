import { WeeklyPoint } from "@/components/dashboard/WeeklyApplicationChart";

export type ApplicationRow = {
  _id?: unknown;
  status?: string;
  dateApplied?: string | Date;
};

export type ApplicationStats = {
  total: number;
  interviewCount: number;
  interviewCompletedCount: number;
  responseRate: number; // percent
  rejectionRate: number; // percent
};

export function calculateApplicationStats(list: ApplicationRow[]): ApplicationStats {
  const total = list.length;

  let interviewCount = 0;
  let interviewCompletedCount = 0;
  let rejectedCount = 0;
  let responseCount = 0; // applied ar ghosted bade shob

  for (const app of list) {
    const status = (app.status ?? "").toLowerCase();

    if (status === "interview") interviewCount++;
    if (status === "interview completed") interviewCompletedCount++;
    if (status === "rejected") rejectedCount++;

    // "applied", "re-applied" ar "ghosted" response na, baki shob response
    if (status !== "applied" && status !== "ghosted" && status !== "re-applied" && status !== "") {
      responseCount++;
    }
  }

  const toPercent = (count: number) => (total === 0 ? 0 : Math.round((count / total) * 100));

  return {
    total,
    interviewCount,
    interviewCompletedCount,
    responseRate: toPercent(responseCount),
    rejectionRate: toPercent(rejectedCount),
  };
}

// Ekta date-ke tar week-er Monday-te round kore dey
function getWeekStart(date: Date) {
  const d = new Date(date);
  const day = d.getDay(); // 0 = Sunday, 1 = Monday, ...
  const diffToMonday = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMonday);
  d.setHours(0, 0, 0, 0);
  return d;
}

export type DayCell = {
  date: number; // 1-31, 0 mane ei cell-ta ei month-er na (padding)
  isCurrentMonth: boolean;
  count: number;
};

export type MonthCalendarData = {
  monthLabel: string; // jemon "September 2026"
  weeks: DayCell[][]; // protita week-e 7-ta cell, Monday-Sunday
  maxCount: number; // color-scale-er jonno, ekta din-e shobcheye beshi koyta
};

export function buildMonthCalendarData(
  list: ApplicationRow[],
  reference: Date = new Date(),
): MonthCalendarData {
  const year = reference.getFullYear();
  const month = reference.getMonth();

  // Ei month-er protita date-e koyta application ache
  const countByDate = new Map<number, number>();
  for (const app of list) {
    if (!app.dateApplied) continue;
    const d = new Date(app.dateApplied);
    if (d.getFullYear() === year && d.getMonth() === month) {
      countByDate.set(d.getDate(), (countByDate.get(d.getDate()) ?? 0) + 1);
    }
  }

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = new Date(year, month, 1).getDay(); // 0 = Sunday
  const leadingBlanks = firstWeekday === 0 ? 6 : firstWeekday - 1; // Monday-start

  const cells: DayCell[] = [];
  for (let i = 0; i < leadingBlanks; i++) {
    cells.push({ date: 0, isCurrentMonth: false, count: 0 });
  }
  for (let date = 1; date <= daysInMonth; date++) {
    cells.push({ date, isCurrentMonth: true, count: countByDate.get(date) ?? 0 });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ date: 0, isCurrentMonth: false, count: 0 });
  }

  const weeks: DayCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  return {
    monthLabel: reference.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
    weeks,
    maxCount: Math.max(0, ...Array.from(countByDate.values())),
  };
}

// Chart-er shobcheye boro range (6 months) koto shoptah
export const MAX_WEEKS = 26;

// "Nov 16 – 22", mash bodlale "Nov 30 – Dec 6"
function weekRange(weekStart: Date) {
  const end = new Date(weekStart);
  end.setDate(end.getDate() + 6);
  const sameMonth = end.getMonth() === weekStart.getMonth();
  return `${shortDate(weekStart)} – ${sameMonth ? end.getDate() : shortDate(end)}`;
}

function shortDate(date: Date) {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function buildWeeklyApplicationData(
  list: ApplicationRow[],
  weeksToShow: number,
): WeeklyPoint[] {
  // Protita week-er count ekta Map-e rakhi, key = week-start-er ISO date
  const countByWeek = new Map<string, number>();

  for (const app of list) {
    if (!app.dateApplied) continue;
    const weekStart = getWeekStart(new Date(app.dateApplied));
    const key = weekStart.toISOString();
    countByWeek.set(key, (countByWeek.get(key) ?? 0) + 1);
  }

  // Ei shoptaher Monday theke ulto dike gune last N-ta week-er list banai
  const thisWeekStart = getWeekStart(new Date());
  const weeks: WeeklyPoint[] = [];

  for (let i = weeksToShow - 1; i >= 0; i--) {
    const weekStart = new Date(thisWeekStart);
    weekStart.setDate(weekStart.getDate() - i * 7);

    weeks.push({
      label: shortDate(weekStart),
      range: weekRange(weekStart),
      count: countByWeek.get(weekStart.toISOString()) ?? 0,
    });
  }

  return weeks;
}

export type DailyApplicationCounts = {
  countByDate: Record<string, number>; // key = "YYYY-MM-DD"
  maxCount: number;
};

export function buildDailyApplicationCounts(
  list: ApplicationRow[],
): DailyApplicationCounts {
  const countByDate: Record<string, number> = {};

  for (const app of list) {
    if (!app.dateApplied) continue;
    const d = new Date(app.dateApplied);
    // "YYYY-MM-DD" format — same key the calendar builds from CalendarDate
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    countByDate[key] = (countByDate[key] ?? 0) + 1;
  }

  const maxCount = Math.max(0, ...Object.values(countByDate));

  return { countByDate, maxCount };
}