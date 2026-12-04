// File: components/dashboard/ApplicationsView.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpRightFromSquare, Magnifier } from "@gravity-ui/icons";
import { Applications } from "@/lib/dataInterfase/application";
import { errorToast } from "@/lib/toasts";
import { ListBox, Select } from "@heroui/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DeleteAlert from "@/lib/utils/DeleteAlert";
import { formatDate } from "@/lib/utils/formatters";
import { inputClass, itemClass, popoverClass, triggerClass } from "@/lib/utils/ApplicationInputs";
import {
  JOB_NATURE_OPTIONS,
  JOB_TYPE_OPTIONS,
  STATUS_OPTIONS,
} from "@/lib/constants/applicationOptions";
import { ApplicationRowSkeleton } from "./ApplicationRowSkeleton";
import { PageHeader } from "./PageHeader";
import { Spinner } from "./Spinner";
import { StatusBadge } from "./StatusBadge";

const PAGE_SIZE = 15;
type Filters = {
  search: string;
  status: string;
  jobType: string;
  jobNature: string;
  sort: string;
};

/* ------------------------------------------------------------ */
/* Styles                                                       */
/* ------------------------------------------------------------ */

// Search, select ar popover er style NewApplicationModal er field theke ashe
// (ApplicationInputs), tai duita jaygay ekoi rokom dekhay.

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40";

// Sort ar Load more: modal-er gol button er moto halka fill, kono border nai
const softButton = `rounded-full bg-white/6 font-medium text-zinc-200 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;

// Row-er dan pasher choto icon button
const rowAction = `inline-flex h-9 w-9 min-w-0 shrink-0 cursor-pointer items-center justify-center rounded-full bg-transparent p-0 text-zinc-500 transition-colors ${focusRing}`;

// Row gulo scroll korleo column-er nam upore atke thake. Sticky cell-er border scroll-er
// sathe chole jay, tai nicher line ta shadow diye.
const headCell =
  "sticky top-0 z-10 bg-[#1C1C1C] px-3 py-3 font-medium shadow-[inset_0_-1px_0_rgb(255_255_255/0.06)]";
const bodyCell = "px-3 py-4 text-[13px] text-zinc-400";

/* ------------------------------------------------------------ */
/* Choto choto helper                                           */
/* ------------------------------------------------------------ */

// Salary dekhano
function formatSalary(app: Applications) {
  if (!app.minSalary && !app.maxSalary) return "—";
  const currency = app.currency ? ` ${app.currency}` : "";

  if (app.minSalary && app.maxSalary) {
    return `${app.minSalary} – ${app.maxSalary}${currency}`;
  }
  if (app.minSalary) return `From ${app.minSalary}${currency}`;
  return `Up to ${app.maxSalary}${currency}`;
}

// Ekta filter dropdown. "all" thakle lekha ta halka, kichu select korle shada.
function FilterSelect({
  label,
  allLabel,
  options,
  value,
  onChange,
  isDisabled,
  className,
}: {
  label: string;
  allLabel: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  isDisabled: boolean;
  className: string;
}) {
  return (
    <Select
      aria-label={label}
      className={`min-w-0 ${className}`}
      value={value}
      onChange={(val) => onChange(String(val ?? "all"))}
      isDisabled={isDisabled}
    >
      <Select.Trigger className={`${triggerClass} cursor-pointer gap-2 @4xl:h-9`}>
        <Select.Value
          className={`block min-w-0 flex-1 truncate text-left text-[13px] capitalize ${
            value === "all" ? "text-zinc-400" : "text-white"
          }`}
        />
        <Select.Indicator className="shrink-0 text-zinc-500" />
      </Select.Trigger>
      <Select.Popover className={popoverClass}>
        <ListBox>
          <ListBox.Item key="all" id="all" textValue={allLabel} className={itemClass}>
            {allLabel}
            <ListBox.ItemIndicator className="text-zinc-400" />
          </ListBox.Item>
          {options.map((option) => (
            <ListBox.Item key={option} id={option} textValue={option} className={itemClass}>
              {option}
              <ListBox.ItemIndicator className="text-zinc-400" />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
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

  // Shesh "Load more"-e je row gulo eseche, egulo kichukkhon highlight hoy
  const [newIds, setNewIds] = useState<string[]>([]);

  // Table-er je ongsho ta scroll kore
  const listRef = useRef<HTMLDivElement>(null);
  // Load more-er somoy prothom faka (skeleton) row
  const firstPendingRef = useRef<HTMLTableRowElement>(null);
  // Shobcheye notun request-er number. Purono request-er uttor pore ashle bad dei.
  const requestRef = useRef(0);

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
    const request = ++requestRef.current;
    setIsLoading(true);
    setIsLoadingMore(false); // majhpothe Load more cholle seta batil
    try {
      const res = await fetch(buildUrl(1, filters));
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      const data = await res.json();
      if (request !== requestRef.current) return;

      setApplications(data.applications);
      setNewIds([]);
      setTotal(data.total);
      setHasMore(data.hasMore);
      setPage(1);
      listRef.current?.scrollTo({ top: 0 }); // notun result shuru theke dekhabe
    } catch {
      if (request !== requestRef.current) return;
      errorToast("Failed to load applications");
    }
    setIsLoading(false);
  }

  // ---------------------------------------------------------- //
  // Step 3: Load More (porer page ane ar niche jog kore)        //
  // ---------------------------------------------------------- //
  async function handleLoadMore() {
    const request = ++requestRef.current;
    setIsLoadingMore(true);
    const nextPage = page + 1;

    try {
      const res = await fetch(
        buildUrl(nextPage, { search, status, jobType, jobNature, sort }),
      );
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      const data = await res.json();
      if (request !== requestRef.current) return;

      const more: Applications[] = data.applications;
      setApplications((prev) => [...prev, ...more]);
      setNewIds(more.map((app) => app._id));
      setTotal(data.total);
      setHasMore(data.hasMore);
      setPage(nextPage);
    } catch {
      if (request !== requestRef.current) return;
      errorToast("Failed to load more applications");
    }
    setIsLoadingMore(false);
  }

  // Load more chaplei notun row-er jaygay neme jay. Na hole notun row gulo niche lukiye
  // thake, ar mone hoy kichui hoy ni. Shesh purono row ta upore dekha jay, jate bujha jay
  // kothay chilam. Phone-e list ta nije scroll kore na, tai shekhane puro page scroll kori.
  useEffect(() => {
    const list = listRef.current;
    const firstPending = firstPendingRef.current;
    if (!isLoadingMore || !list || !firstPending) return;

    const headHeight = list.querySelector("thead")?.offsetHeight ?? 0;
    const lastRowHeight = firstPending.previousElementSibling?.getBoundingClientRect().height ?? 0;
    const rowTop = firstPending.getBoundingClientRect().top - lastRowHeight - headHeight;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior = reduceMotion ? "auto" : "smooth";

    if (list.scrollHeight > list.clientHeight) {
      list.scrollBy({ top: rowTop - list.getBoundingClientRect().top, behavior });
    } else {
      window.scrollBy({ top: rowTop, behavior });
    }
  }, [isLoadingMore]);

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
    setJobNature("all");
    setSort("desc");
    loadFirstPage({ search: "", status: "all", jobType: "all", jobNature: "all", sort: "desc" });
  }


  // Load more-er somoy koyta faka row dekhabo: joto gulo ashbe thik toto
  const pendingCount = isLoadingMore
    ? Math.min(PAGE_SIZE, Math.max(1, total - applications.length))
    : 0;

  const isFiltered =
    search !== "" ||
    status !== "all" ||
    jobType !== "all" ||
    jobNature !== "all" ||
    sort !== "desc";

  /* ---------------------------------------------------------- */
  /* UI                                                          */
  /* ---------------------------------------------------------- */
  // Layout er breakpoint gulo screen na, panel er nijer width dekhe (@container),
  // karon md theke sidebar 256px jayga niye ney.
  //
  // Panel-er height fixed: sidebar-er soman (upore niche 0.75rem kore faka), bhitore shudhu
  // row gulo scroll kore. Phone ar khub choto window-te jayga kom, tai shekhane puro page
  // scroll kore. Height bodlale applications/loading.tsx-eo bodlate hobe.
  return (
    <div className="@container flex flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#1C1C1C] text-white md:[@media(min-height:40rem)]:h-[calc(100dvh-1.5rem)]">
      {/* ---------- Title bar: bame title ar koyta ache, dane search ---------- */}
      <PageHeader
        title={
          <>
            Applications{" "}
            <span className="ml-1 font-normal text-zinc-500 tabular-nums">{total}</span>
          </>
        }
      >
        <p aria-live="polite" className="sr-only">
          {isLoading || isLoadingMore
            ? "Loading"
            : `Showing ${applications.length} of ${total} application${total === 1 ? "" : "s"}`}
        </p>

        {isFiltered && (
          <button
            type="button"
            onClick={handleReset}
            disabled={isLoading}
            className={`-mr-3 h-9 rounded-full px-3 text-[13px] font-medium text-zinc-400 transition-colors hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 @2xl:mr-0 ${focusRing}`}
          >
            Reset filters
          </button>
        )}

        <div className="relative w-full @2xl:w-72 @3xl:w-80">
          <Magnifier className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            aria-label="Search applications"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder="Company or position"
            className={`${inputClass} pr-24 pl-11`}
          />
          <button
            type="button"
            onClick={handleSearch}
            disabled={isLoading}
            className={`absolute top-1 right-1 h-9 rounded-full bg-white px-4 text-[13px] font-semibold text-[#141414] transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-70 ${focusRing}`}
          >
            Search
          </button>
        </div>
      </PageHeader>

      {/* ---------- Filter strip ---------- */}
      <div className="grid shrink-0 grid-cols-2 gap-2 border-y border-white/6 px-4 py-3 sm:px-6 @xl:grid-cols-4 @4xl:flex">
        <FilterSelect
          className="@4xl:w-46"
          label="Status"
          allLabel="All statuses"
          options={STATUS_OPTIONS}
          value={status}
          onChange={handleStatusChange}
          isDisabled={isLoading}
        />
        <FilterSelect
          className="@4xl:w-36"
          label="Job type"
          allLabel="All types"
          options={JOB_TYPE_OPTIONS}
          value={jobType}
          onChange={handleJobTypeChange}
          isDisabled={isLoading}
        />
        <FilterSelect
          className="@4xl:w-36"
          label="Job nature"
          allLabel="All natures"
          options={JOB_NATURE_OPTIONS}
          value={jobNature}
          onChange={handleJobNatureChange}
          isDisabled={isLoading}
        />
        <button
          type="button"
          onClick={handleSortChange}
          disabled={isLoading}
          title="Change sort order"
          className={`flex h-11 items-center justify-center gap-2 px-4 text-[13px] @4xl:ml-auto @4xl:h-9 ${softButton}`}
        >
          {sort === "desc" ? (
            <ArrowDown className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <ArrowUp className="h-3.5 w-3.5 shrink-0" />
          )}
          {sort === "desc" ? "Newest" : "Oldest"}
        </button>
      </div>

      {/* ---------- List: shudhu ei ongsho ta scroll kore ---------- */}
      <div
        ref={listRef}
        className="flex min-h-0 flex-1 flex-col overflow-y-auto [scrollbar-color:rgb(255_255_255/0.15)_transparent] [scrollbar-width:thin]"
      >
        {applications.length === 0 ? (
          <div className="m-auto px-6 py-16 text-center">
            {isLoading ? (
              <p className="text-[13px] text-zinc-500">Loading…</p>
            ) : (
              <>
                <p className="text-base font-semibold tracking-tight">
                  {isFiltered ? "No matches" : "No applications yet"}
                </p>
                <p className="mt-0.5 text-[13px] text-zinc-500">
                  {isFiltered
                    ? "Try a different search or reset the filters."
                    : "Save your first one with New application."}
                </p>
              </>
            )}
          </div>
        ) : (
          <table className="w-full border-collapse text-left" aria-busy={isLoading || isLoadingMore}>
            {/* Choto jaygay header lage na: status ar date company-r niche chole jay */}
            <thead className="hidden text-[13px] text-zinc-500 @xl:table-header-group">
              <tr>
                <th className={`${headCell} pl-4 sm:pl-6`}>Company</th>
                <th className={headCell}>Status</th>
                <th className={`${headCell} hidden @2xl:table-cell`}>Type</th>
                <th className={`${headCell} hidden @4xl:table-cell`}>Location</th>
                <th className={`${headCell} hidden @5xl:table-cell`}>Salary</th>
                <th className={headCell}>Applied</th>
                <th className={`${headCell} pr-4 sm:pr-6`}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>

            {/* Filter bodlale purono row gulo halka hoye thake, table khali hoye lafay na */}
            <tbody
              className={`divide-y divide-white/6 transition-opacity duration-200 ${
                isLoading ? "pointer-events-none opacity-50" : ""
              }`}
            >
              {applications.map((app) => (
                // Puro row click korle details page khole. Company nam-e
                // alada Link ache, jate keyboard use korar user-ra-o dhukte pare.
                <tr
                  key={app._id}
                  onClick={() => openDetails(app._id)}
                  className={`cursor-pointer transition-colors hover:bg-white/3 ${
                    newIds.includes(app._id) ? "row-just-added" : ""
                  }`}
                >
                  <td className="py-4 pr-3 pl-4 sm:pl-6">
                    <Link
                      href={`/dashboard/applications/${app._id}`}
                      className={`block rounded-lg ${focusRing}`}
                    >
                      <span className="block text-sm font-semibold wrap-anywhere text-white">
                        {app.companyName}
                      </span>
                      {app.position && (
                        <span className="mt-0.5 block text-[13px] text-zinc-500">{app.position}</span>
                      )}
                    </Link>
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 @xl:hidden">
                      <StatusBadge status={app.status} />
                      <span className="text-xs text-zinc-500">{formatDate(app.dateApplied)}</span>
                    </div>
                  </td>

                  <td className={`${bodyCell} hidden whitespace-nowrap @xl:table-cell`}>
                    <StatusBadge status={app.status} />
                  </td>

                  {/* Company/position er motoi dui line: upore type, niche nature */}
                  <td className={`${bodyCell} hidden whitespace-nowrap capitalize @2xl:table-cell`}>
                    {app.jobType && <span className="block">{app.jobType}</span>}
                    {app.jobNature && <span className="block text-zinc-500">{app.jobNature}</span>}
                    {!app.jobType && !app.jobNature && "—"}
                  </td>

                  <td className={`${bodyCell} hidden @4xl:table-cell`}>{app.location || "—"}</td>

                  <td className={`${bodyCell} hidden whitespace-nowrap @5xl:table-cell`}>
                    {formatSalary(app)}
                  </td>

                  <td className={`${bodyCell} hidden whitespace-nowrap @xl:table-cell`}>
                    {formatDate(app.dateApplied)}
                  </td>

                  <td
                    className="w-px pt-2 pr-2 pl-1 text-right align-top whitespace-nowrap sm:pr-4 @xl:py-4 @xl:align-middle"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Link
                      href={app.jobUrl}
                      title="Open job post"
                      aria-label={`Open job post for ${app.companyName}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${rowAction} hover:bg-white/10 hover:text-white`}
                    >
                      <ArrowUpRightFromSquare className="h-4 w-4" />
                    </Link>

                    <DeleteAlert
                      app={app}
                      setApplications={setApplications}
                      setTotal={setTotal}
                      className={`${rowAction} hover:bg-rose-500/10 hover:text-rose-400`}
                    />
                  </td>
                </tr>
              ))}

              {/* Load more cholche: notun row gulo ekhanei ashbe */}
              {Array.from({ length: pendingCount }, (_, i) => (
                <ApplicationRowSkeleton
                  key={`pending-${i}`}
                  index={i}
                  ref={i === 0 ? firstPendingRef : undefined}
                  keepColumns
                  className="animate-pulse"
                />
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ---------- Footer: koyta dekhacchi, ar baki thakle Load more ---------- */}
      {/* Shob load hoye geleo thake, jate bujha jay ar baki nei */}
      {(hasMore || (page > 1 && applications.length > 0)) && (
        <div className="flex min-h-16 shrink-0 items-center justify-between gap-4 border-t border-white/10 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 text-[13px] text-zinc-400 tabular-nums">
            <span
              aria-hidden="true"
              className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-white/15 sm:block"
            >
              <span
                className="block h-full rounded-full bg-white transition-[width] duration-500"
                style={{ width: `${Math.min(100, (applications.length / Math.max(1, total)) * 100)}%` }}
              />
            </span>
            {applications.length >= total
              ? `All ${total} applications shown`
              : `Showing ${applications.length} of ${total}`}
          </div>

          {hasMore && (
            <button
              type="button"
              onClick={handleLoadMore}
              disabled={isLoading || isLoadingMore}
              className={`flex items-center gap-2 px-5 py-2.5 text-sm ${softButton}`}
            >
              {isLoadingMore && <Spinner />}
              {isLoadingMore ? "Loading…" : "Load more"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
