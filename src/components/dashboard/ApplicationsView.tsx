// File: components/dashboard/ApplicationsView.tsx
"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpRightFromSquare, Magnifier, } from "@gravity-ui/icons";
import { Applications } from "@/lib/dataInterfase/application";
import { errorToast } from "@/lib/toasts";
import { ListBox, Select } from "@heroui/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DeleteAlert from "@/lib/utils/DeleteAlert";

const PAGE_SIZE = 15;
type Filters = {
  search: string;
  status: string;
  jobType: string;
  jobNature: string;
  sort: string;
};

// Dropdown er option gulo ekhane hardcoded.
// Database-e jemon lekha ache (boro/choto hater shoho) hubohu temon likhbe,
// karon filter ta exact match kore.
const STATUS_OPTIONS = [
  "applied",
  "re-applied",
  "second-phase",
  "third-phase",
  "interview",
  "interview completed",
  "offered",
  "working",
  "rejected",
  "ghosted",
];


const JOB_TYPE_OPTIONS = [
  "remote",
  "on-site",
  "hybrid"
];
const JOB_NATURE_OPTIONS = [
  "full-time",
  "part-time",
  "internship",
  "intern & flexible",
  "intern & Unpaid",
  "intern & Full-time",
  "unpaid",
  "contractual",
];

/* ------------------------------------------------------------ */
/* Shared control styles (select, sort button, search input)    */
/* ------------------------------------------------------------ */

// Shob control er common style
const controlBase =
  "h-10 w-full rounded-xl border border-white/10 bg-[#161616] px-3.5 text-xs font-medium text-zinc-200 outline-none transition-all duration-150 hover:border-white/20 hover:bg-white/5 focus-visible:border-white/30 focus-visible:ring-2 focus-visible:ring-white/10 disabled:cursor-not-allowed disabled:opacity-50";

// Select trigger
const selectTrigger = `${controlBase} flex items-center justify-between gap-3 px-3 sm:px-3.5`;

// Select er selected text (arrow er sathe jate na mishe, tai pr-1 + truncate)
const selectValue =
  "block min-w-0 flex-1 truncate pr-1 text-left text-[11px] font-medium capitalize leading-none sm:text-xs";

// Select er arrow
const selectIndicator = "ml-auto h-3.5 w-3.5 shrink-0 text-zinc-400";

// Select popover (trigger er width er soman)
const selectPopover =
  "z-50 min-w-(--trigger-width) max-w-[90vw] rounded-xl border border-white/10 bg-[#1c1c1c] p-1 shadow-2xl shadow-black/50";

// Dropdown item
const selectItem =
  "flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-[12px] font-medium capitalize text-zinc-300 sm:text-md outline-none transition-colors duration-100 hover:bg-white/10 data-focused:bg-white/10 data-selected:text-white";

/* ------------------------------------------------------------ */
/* Choto choto helper function                                  */
/* ------------------------------------------------------------ */

// Status onujayi badge er color
function getStatusColor(status: string) {
  const s = status.toLowerCase();

  // Applied: primary (shada) er halka version
  if (s === "applied") return "bg-white/10 text-zinc-100 border-white/20";

  // Second phase: halka nil (sky blue)
  if (s === "second-phase") return "bg-[#8EC5F7]/10 text-[#8EC5F7] border-[#8EC5F7]/25";

  // Third phase: teal
  if (s === "third-phase") return "bg-[#6FD3C2]/10 text-[#6FD3C2] border-[#6FD3C2]/25";

  // Interview: holud
  if (s === "interview") return "bg-[#F7E78F]/10 text-[#F7E78F] border-[#F7E78F]/25";

  // Interview Completed: lavender
  if (s === "interview completed") return "bg-[#B9A0F3]/10 text-[#B9A0F3] border-[#B9A0F3]/25";

  // Offered: shada, shobcheye ujjol
  if (s === "offered") return "bg-white/20 text-white border-white/40";

  // Working: shobuj (final goal, tai solid border)
  if (s === "working") return "bg-[#86E3A0]/15 text-[#86E3A0] border-[#86E3A0]/40";

  // Rejected: lal
  if (s === "rejected") return "bg-rose-400/10 text-rose-300 border-rose-400/25";

  // Re-applied: peach/orange (abar chesta korchi, applied er ekta warm variant)
  if (s === "re-applied") return "bg-[#F7B98F]/10 text-[#F7B98F] border-[#F7B98F]/25";

  // Ghosted: dashed border (fade out hoye gelo)
  if (s === "ghosted") return "bg-transparent text-zinc-500 border-dashed border-white/20";

  return "bg-white/5 text-zinc-400 border-white/10";
}
// Date ke sundor format e dekhano (Oct 12, 2026) — deterministic, timezone shift chara
function formatDate(date: string) {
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

// Salary dekhano
function formatSalary(app: Applications) {
  if (!app.minSalary && !app.maxSalary) return "—";
  const currency = app.currency ? ` ${app.currency}` : "";

  if (app.minSalary && app.maxSalary) {
    return `${app.minSalary} - ${app.maxSalary}${currency}`;
  }
  if (app.minSalary) return `From ${app.minSalary}${currency}`;
  return `Up to ${app.maxSalary}${currency}`;
}


/* ------------------------------------------------------------ */
/* Main Component                                               */
/* ------------------------------------------------------------ */

export function ApplicationsView({
  initialApplications,
  initialTotal,
  initialHasMore,
}: {
  initialApplications: Applications[];
  initialTotal: number;
  initialHasMore: boolean;
}) {
  // Data state
  const [applications, setApplications] = useState(initialApplications);
  const [total, setTotal] = useState(initialTotal);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [page, setPage] = useState(1);

  // Filter state
  const [searchInput, setSearchInput] = useState(""); // input er moddhe ja lekha ache
  const [search, setSearch] = useState(""); // jeta ashole search hoyeche
  const [status, setStatus] = useState("all");
  const [jobType, setJobType] = useState("all");
  const [jobNature, setJobNature] = useState("all");
  const [sort, setSort] = useState("desc");

  // Loading state
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Row click korle details page-e jawar jonno
  const router = useRouter();

  function openDetails(id: string) {
    router.push(`/dashboard/applications/${id}`);
  }


  // ---------------------------------------------------------- //
  // Step 1: API url banano (shob filter shoho)                  //
  // ---------------------------------------------------------- //
  function buildUrl(pageNumber: number, filters: Filters) {
    const params = new URLSearchParams({
      page: String(pageNumber),
      limit: String(PAGE_SIZE),
      sort: filters.sort,
    });

    if (filters.status !== "all") params.set("status", filters.status);
    if (filters.jobType !== "all") params.set("jobType", filters.jobType);
    if (filters.jobNature !== "all") params.set("jobNature", filters.jobNature);
    if (filters.search) params.set("search", filters.search);

    return `/api/applications?${params.toString()}`;
  }

  // ---------------------------------------------------------- //
  // Step 2: Page 1 er data ana (filter/search/sort change hole) //
  // ---------------------------------------------------------- //
  async function loadFirstPage(filters: Filters) {
    setIsLoading(true);
    try {
      const res = await fetch(buildUrl(1, filters));
      const data = await res.json();

      setApplications(data.applications);
      setTotal(data.total);
      setHasMore(data.hasMore);
      setPage(1);
    } catch (error) {
      errorToast("Failed to load applications");
    }
    setIsLoading(false);
  }

  // ---------------------------------------------------------- //
  // Step 3: Load More (porer page ane ar niche jog kore)        //
  // ---------------------------------------------------------- //
  async function handleLoadMore() {
    setIsLoadingMore(true);
    const nextPage = page + 1;

    try {
      const res = await fetch(
        buildUrl(nextPage, { search, status, jobType, jobNature, sort }),
      );
      const data = await res.json();

      setApplications([...applications, ...data.applications]);
      setHasMore(data.hasMore);
      setPage(nextPage);
    } catch (error) {
      errorToast("Failed to load more applications");
    }
    setIsLoadingMore(false);
  }

  // ---------------------------------------------------------- //
  // Step 4: Filter / search / sort handler gulo                 //
  // ---------------------------------------------------------- //
  function handleStatusChange(value: string) {
    setStatus(value);
    loadFirstPage({ search, status: value, jobType, jobNature, sort });
  }

  function handleJobTypeChange(value: string) {
    setJobType(value);
    loadFirstPage({ search, status, jobType: value, jobNature, sort });
  }

  function handleJobNatureChange(value: string) {
    setJobNature(value);
    loadFirstPage({ search, status, jobType, jobNature: value, sort });
  }

  function handleSortChange() {
    const newSort = sort === "desc" ? "asc" : "desc";
    setSort(newSort);
    loadFirstPage({ search, status, jobType, jobNature, sort: newSort });
  }

  function handleSearch() {
    const text = searchInput.trim();
    setSearch(text);
    loadFirstPage({ search: text, status, jobType, jobNature, sort });
  }

  function handleReset() {
    setSearchInput("");
    setSearch("");
    setStatus("all");
    setJobType("all");
    setSort("desc");
    loadFirstPage({ search: "", status: "all", jobType: "all", jobNature: "all", sort: "desc" });
  }



  const isFiltered =
    search !== "" || status !== "all" || jobType !== "all" || sort !== "desc";

  /* ---------------------------------------------------------- */
  /* UI                                                          */
  /* ---------------------------------------------------------- */
  return (
    <div className="space-y-6">
      {/* ---------- Filter bar ---------- */}
      <div className="rounded-2xl border border-white/10 bg-white/3 p-3.5 sm:p-4">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          {/* Search input */}
          <div className="relative min-w-0 flex-1">
            <Magnifier className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Search applied jobs.."
              className={`${controlBase} pl-10 text-sm placeholder:text-zinc-500`}
            />
          </div>

          {/* Controls: mobile e 2x2 grid, sm+ e ek line */}
          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
            {/* Status */}
            <Select
              className="min-w-0 sm:w-52"
              value={status}
              onChange={(val) => handleStatusChange(String(val ?? "all"))}
              isDisabled={isLoading}
              placeholder="All Statuses"
            >
              <Select.Trigger className={selectTrigger}>
                <Select.Value className={selectValue} />
                <Select.Indicator className={selectIndicator} />
              </Select.Trigger>
              <Select.Popover className={selectPopover}>
                <ListBox className="flex max-h-72 flex-col gap-0.5 overflow-y-auto">
                  <ListBox.Item key="all" id="all" textValue="All Statuses" className={selectItem}>
                    All Statuses
                    <ListBox.ItemIndicator className="text-zinc-400" />
                  </ListBox.Item>
                  {STATUS_OPTIONS.map((s) => (
                    <ListBox.Item key={s} id={s} textValue={s} className={selectItem}>
                      {s}
                      <ListBox.ItemIndicator className="text-zinc-400" />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>

            {/* Job type */}
            <Select
              className="min-w-0 sm:w-40"
              value={jobType}
              onChange={(val) => handleJobTypeChange(String(val ?? "all"))}
              isDisabled={isLoading}
              placeholder="All Types"
            >
              <Select.Trigger className={selectTrigger}>
                <Select.Value className={selectValue} />
                <Select.Indicator className={selectIndicator} />
              </Select.Trigger>
              <Select.Popover className={selectPopover}>
                <ListBox className="flex flex-col gap-0.5">
                  <ListBox.Item key="all" id="all" textValue="All Types" className={selectItem}>
                    All Types
                    <ListBox.ItemIndicator className="text-zinc-400" />
                  </ListBox.Item>
                  {JOB_TYPE_OPTIONS.map((t) => (
                    <ListBox.Item key={t} id={t} textValue={t} className={selectItem}>
                      {t}
                      <ListBox.ItemIndicator className="text-zinc-400" />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>
            <Select
              className="min-w-0 sm:w-40"
              value={jobNature}
              onChange={(val) => handleJobNatureChange(String(val ?? "all"))}
              isDisabled={isLoading}
              placeholder="All Natures"
            >
              <Select.Trigger className={selectTrigger}>
                <Select.Value className={selectValue} />
                <Select.Indicator className={selectIndicator} />
              </Select.Trigger>
              <Select.Popover className={selectPopover}>
                <ListBox className="flex flex-col gap-0.5">
                  <ListBox.Item key="all" id="all" textValue="All Natures" className={selectItem}>
                    All Natures
                    <ListBox.ItemIndicator className="text-zinc-400" />
                  </ListBox.Item>
                  {JOB_NATURE_OPTIONS.map((t) => (
                    <ListBox.Item key={t} id={t} textValue={t} className={selectItem}>
                      {t}
                      <ListBox.ItemIndicator className="text-zinc-400" />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>

            {/* Sort */}
            <button
              onClick={handleSortChange}
              disabled={isLoading}
              className={`${controlBase} flex items-center justify-center gap-2 sm:w-auto`}
            >
              {sort === "desc" ? (
                <ArrowDown className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <ArrowUp className="h-3.5 w-3.5 shrink-0" />
              )}
              <span className="truncate">{sort === "desc" ? "Newest" : "Oldest"}</span>
            </button>

            {/* Search (primary action) */}
            <button
              onClick={handleSearch}
              disabled={isLoading}
              className="flex h-9 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 text-xs font-semibold text-black transition-all duration-150 hover:bg-zinc-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              <Magnifier className="h-3.5 w-3.5 shrink-0" />
              Search
            </button>

            {/* Reset */}
            {isFiltered && (
              <button
                onClick={handleReset}
                className="col-span-2 h-10 rounded-xl border border-dashed border-white/15 px-4 text-xs font-medium text-zinc-400 transition-colors hover:border-white/30 hover:text-white sm:col-span-1 sm:w-auto"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Counter */}
        <div className="mt-3 border-t border-white/5 pt-2.5 text-xs text-zinc-500">
          {isLoading ? (
            <span>Loading…</span>
          ) : (
            <span>
              Found <strong className="text-zinc-300">{total}</strong> application
              {total === 1 ? "" : "s"}
              {applications.length < total && ` (showing ${applications.length})`}
            </span>
          )}
        </div>
      </div>

      {/* ---------- Table ---------- */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/3">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-zinc-300">
            <thead>
              <tr className="border-b border-white/10 bg-white/2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                <th className="px-5 py-3.5">Company & Role</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="hidden px-4 py-3.5 sm:table-cell">Type & Nature</th>
                <th className="hidden px-4 py-3.5 md:table-cell">Location</th>
                <th className="hidden px-4 py-3.5 lg:table-cell">Salary</th>
                <th className="px-4 py-3.5">Date Applied</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-zinc-500">
                    Loading…
                  </td>
                </tr>
              ) : applications.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-zinc-500">
                    No applications found.
                  </td>
                </tr>
              ) : (
                applications.map((app) => (
                  // Puro row click korle details page khole. Company nam-e
                  // alada Link ache, jate keyboard use korar user-ra-o dhukte pare.
                  <tr
                    key={app._id}
                    onClick={() => openDetails(app._id)}
                    className="cursor-pointer hover:bg-white/2"
                  >
                    <td className="px-5 py-3.5">
                      <Link
                        href={`/dashboard/applications/${app._id}`}
                        className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                      >
                        <div className="font-semibold text-white group-hover:underline decoration-white/30 underline-offset-2">
                          {app.companyName}
                        </div>
                        <div className="text-xs text-zinc-400">{app.position}</div>
                      </Link>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${getStatusColor(app.status)}`}
                      >
                        {app.status}
                      </span>
                    </td>

                    <td className="hidden px-4 py-3.5 text-xs capitalize text-zinc-400 sm:table-cell">
                      {[app.jobType, app.jobNature].filter(Boolean).join(" • ") || "—"}
                    </td>

                    <td className="hidden px-4 py-3.5 text-xs text-zinc-400 md:table-cell">
                      {app.location || "—"}
                    </td>

                    <td className="hidden px-4 py-3.5 text-xs text-zinc-400 lg:table-cell">
                      {formatSalary(app)}
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap text-xs text-zinc-400">
                      {formatDate(app.dateApplied)}
                    </td>

                    <td
                      className="px-5 py-3.5 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Link
                        href={app.jobUrl}
                        title="View Job URL"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center rounded-lg p-2 text-zinc-400 hover:bg-white/10 hover:text-white"
                      >
                        <ArrowUpRightFromSquare className="h-4 w-4" />
                      </Link>

                      <DeleteAlert app={app} setApplications={setApplications} setTotal={setTotal} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Load More */}
        {!isLoading && hasMore && (
          <div className="border-t border-white/5 p-4 text-center">
            <button
              onClick={handleLoadMore}
              disabled={isLoadingMore}
              className="rounded-xl border border-white/10 bg-white/5 px-6 py-2.5 text-xs font-semibold text-zinc-200 hover:bg-white/10 disabled:opacity-60"
            >
              {isLoadingMore
                ? "Loading…"
                : `Load More (${total - applications.length} remaining)`}
            </button>
          </div>
        )}
      </div>




    </div>
  );
}
