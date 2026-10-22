// File: components/dashboard/ApplicationsView.tsx
"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpRightFromSquare, Eye, Magnifier, TrashBin } from "@gravity-ui/icons";
import { Applications } from "@/lib/dataInterfase/application";
import { deleteApplicationAction } from "@/lib/actions/applications";
import { errorToast, successToast } from "@/lib/toasts";
import { ListBox, Select } from "@heroui/react";
import Link from "next/link";

const PAGE_SIZE = 15;

// Dropdown er option gulo ekhane hardcoded.
// Database-e jemon lekha ache (boro/choto hater shoho) hubohu temon likhbe,
// karon filter ta exact match kore.
const STATUS_OPTIONS = [
  "applied",
  "interview",
  "interview completed",
  "offer",
  "rejected",
  "ghosted",
];

const JOB_TYPE_OPTIONS = [
  "full-time",
  "part-time",
  "internship",
  "contract",
  "freelance",
  "remote",
];

/* ------------------------------------------------------------ */
/* Choto choto helper function                                  */
/* ------------------------------------------------------------ */

// Status onujayi badge er color
// Status onujayi dot-er color
function getStatusColor(status: string) {
  const s = status.toLowerCase();

  // Applied: primary (shada) er halka version
  if (s === "applied") return "bg-white/10 text-zinc-100 border-white/20";

  // Interview: holud
  if (s === "interview") return "bg-[#F7E78F]/10 text-[#F7E78F] border-[#F7E78F]/25";

  // Interview Completed: lavender
  if (s === "interview completed") return "bg-[#B9A0F3]/10 text-[#B9A0F3] border-[#B9A0F3]/25";

  // Offer: shada, kintu applied er cheye ujjol (shobcheye bhalo status)
  if (s === "offer") return "bg-white/20 text-white border-white/40";

  // Rejected: kono background nai, shudhu dhushor text
  if (s === "rejected") return "bg-rose-400/10 text-rose-300 border-rose-400/25";

  // Ghosted: rejected er moto, kintu dashed border (fade out hoye gelo)
  if (s === "ghosted") return "bg-transparent text-zinc-500 border-dashed border-white/20";

  return "bg-white/5 text-zinc-400 border-white/10";
}
// Date ke sundor format e dekhano (Oct 12, 2026)
function formatDate(date: string) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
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
/* Details Modal                                                */
/* ------------------------------------------------------------ */

function DetailsModal({ app, onClose }: { app: Applications; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#161616] p-6 text-zinc-100">
        <h2 className="text-lg font-semibold text-white">{app.companyName}</h2>
        <p className="text-sm text-zinc-400">{app.position}</p>

        <div className="mt-4 max-h-[60vh] space-y-3 overflow-y-auto text-sm">
          <p>Status: {app.status}</p>
          <p>Date Applied: {formatDate(app.dateApplied)}</p>
          <p>Type: {[app.jobType, app.jobNature].filter(Boolean).join(" • ") || "—"}</p>
          <p>Location: {app.location || "—"}</p>
          <p>Salary: {formatSalary(app)}</p>

          {app.engagementWay && <p>Applied Via: {app.engagementWay}</p>}
          {app.additionalDate && <p>Interview Date: {formatDate(app.additionalDate)}</p>}

          {app.jobUrl && (
            <a
              href={app.jobUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:underline"
            >
              Open Job Posting
            </a>
          )}

          {app.additionalNote && (
            <p className="whitespace-pre-wrap rounded-xl border border-white/5 p-3 text-xs text-zinc-300">
              {app.additionalNote}
            </p>
          )}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs text-zinc-200 hover:bg-white/10"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ */
/* Delete Modal                                                 */
/* ------------------------------------------------------------ */

function DeleteModal({
  app,
  onConfirm,
  onCancel,
  isDeleting,
}: {
  app: Applications;
  onConfirm: () => void;
  onCancel: () => void;
  isDeleting: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#161616] p-6 text-zinc-100">
        <h3 className="text-base font-semibold text-white">Delete Application</h3>
        <p className="mt-2 text-xs text-zinc-400">
          Are you sure you want to delete {app.companyName} ({app.position})?
          This cannot be undone.
        </p>

        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-zinc-300 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="rounded-xl bg-rose-600 px-3.5 py-2 text-xs text-white hover:bg-rose-500 disabled:opacity-50"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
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
  const [sort, setSort] = useState("desc");

  // Loading state
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Modal state
  const [selectedApp, setSelectedApp] = useState<Applications | null>(null);
  const [deletingApp, setDeletingApp] = useState<Applications | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // ---------------------------------------------------------- //
  // Step 1: API url banano (shob filter shoho)                  //
  // ---------------------------------------------------------- //
  function buildUrl(pageNumber: number, filters: any) {
    const params = new URLSearchParams({
      page: String(pageNumber),
      limit: String(PAGE_SIZE),
      sort: filters.sort,
    });

    if (filters.status !== "all") params.set("status", filters.status);
    if (filters.jobType !== "all") params.set("jobType", filters.jobType);
    if (filters.search) params.set("search", filters.search);

    return `/api/applications?${params.toString()}`;
  }

  // ---------------------------------------------------------- //
  // Step 2: Page 1 er data ana (filter/search/sort change hole) //
  // ---------------------------------------------------------- //
  async function loadFirstPage(filters: any) {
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
        buildUrl(nextPage, { search, status, jobType, sort }),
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
    loadFirstPage({ search, status: value, jobType, sort });
  }

  function handleJobTypeChange(value: string) {
    setJobType(value);
    loadFirstPage({ search, status, jobType: value, sort });
  }

  function handleSortChange() {
    const newSort = sort === "desc" ? "asc" : "desc";
    setSort(newSort);
    loadFirstPage({ search, status, jobType, sort: newSort });
  }

  function handleSearch() {
    const text = searchInput.trim();
    setSearch(text);
    loadFirstPage({ search: text, status, jobType, sort });
  }

  function handleReset() {
    setSearchInput("");
    setSearch("");
    setStatus("all");
    setJobType("all");
    setSort("desc");
    loadFirstPage({ search: "", status: "all", jobType: "all", sort: "desc" });
  }

  // ---------------------------------------------------------- //
  // Step 5: Delete                                              //
  // ---------------------------------------------------------- //
  async function handleDelete() {
    if (!deletingApp) return;
    setIsDeleting(true);

    try {
      const res = await deleteApplicationAction(deletingApp._id);

      if (res?.success) {
        successToast("Application deleted successfully");
        // list theke bad dei
        setApplications(applications.filter((a) => a._id !== deletingApp._id));
        setTotal(total - 1);
        setDeletingApp(null);
      } else {
        errorToast(res?.error || "Failed to delete application");
      }
    } catch (error) {
      errorToast("Something went wrong");
    }
    setIsDeleting(false);
  }

  const isFiltered =
    search !== "" || status !== "all" || jobType !== "all" || sort !== "desc";

  /* ---------------------------------------------------------- */
  /* UI                                                          */
  /* ---------------------------------------------------------- */
  return (
    <div className="space-y-6">
      {/* ---------- Filter bar ---------- */}
      <div className="rounded-2xl border border-white/10 bg-white/3 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="relative flex-1 min-w-55">
            <Magnifier className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Search applied jobs.."
              className="w-full rounded-xl border border-white/10 bg-[#161616] py-2 pl-10 pr-3.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-white/30 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleSearch}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-zinc-200 hover:bg-white/10"
            >
              Search
            </button>

            <Select
              value={status}
              onChange={(val) => handleStatusChange(String(val ?? "all"))}
              isDisabled={isLoading}
              placeholder="All Statuses">
              <Select.Trigger className="flex items-center justify-between gap-1.5 rounded-xl border border-white/10 bg-[#161616] px-3 py-2 text-xs text-zinc-200 min-w-32.5 outline-none hover:bg-white/5 disabled:opacity-50">
                <Select.Value className="capitalize" />
                <Select.Indicator className="h-3.5 w-3.5 text-zinc-400" />
              </Select.Trigger>
              <Select.Popover className="z-50 rounded-xl border border-white/10 bg-[#1c1c1c] p-1 shadow-2xl">
                <ListBox className="flex flex-col gap-0.5">
                  <ListBox.Item key="all" id="all" className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/10 data-selected:text-white transition-all duration-100 ease-in-out">
                    All Statuses
                    <ListBox.ItemIndicator className="text-zinc-400" />
                  </ListBox.Item>
                  {STATUS_OPTIONS.map((s) => (
                    <ListBox.Item key={s} id={s} textValue={s} className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-1.5 text-xs capitalize text-zinc-300 hover:bg-white/10 data-selected:text-white transition-all duration-100 ease-in-out">
                      {s}
                      <ListBox.ItemIndicator className="text-zinc-400" />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>

            <Select
              value={jobType}
              onChange={(val) => handleJobTypeChange(String(val ?? "all"))}
              isDisabled={isLoading}
              placeholder="All Types">
              <Select.Trigger className="flex items-center justify-between gap-1.5 rounded-xl border border-white/10 bg-[#161616] px-3 py-2 text-xs text-zinc-200 min-w-30 outline-none hover:bg-white/5 disabled:opacity-50">
                <Select.Value className="capitalize" />
                <Select.Indicator className="h-3.5 w-3.5 text-zinc-400" />
              </Select.Trigger>
              <Select.Popover className="z-50 rounded-xl border border-white/10 bg-[#1c1c1c] p-1 shadow-2xl">
                <ListBox className="flex flex-col gap-0.5">
                  <ListBox.Item key="all" id="all" textValue="All Types" className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/10 data-selected:text-white transition-all duration-100 ease-in-out">
                    All Types
                    <ListBox.ItemIndicator className="text-zinc-400" />
                  </ListBox.Item>
                  {JOB_TYPE_OPTIONS.map((t) => (
                    <ListBox.Item key={t} id={t} textValue={t} className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-1.5 text-xs capitalize text-zinc-300 hover:bg-white/10 data-selected:text-white transition-all duration-100 ease-in-out">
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
              className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#161616] px-3 py-2 text-xs text-zinc-200 hover:bg-white/5"
            >
              {sort === "desc" ? (
                <ArrowDown className="h-3.5 w-3.5" />
              ) : (
                <ArrowUp className="h-3.5 w-3.5" />
              )}
              <span>Date: {sort === "desc" ? "Newest" : "Oldest"}</span>
            </button>

            {/* Reset */}
            {isFiltered && (
              <button
                onClick={handleReset}
                className="rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-xs text-zinc-400 hover:text-white"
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
                  <tr key={app._id} className="hover:bg-white/2">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-white">{app.companyName}</div>
                      <div className="text-xs text-zinc-400">{app.position}</div>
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

                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <Link
                        href={app.jobUrl}
                        title="View Job URL"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center rounded-lg p-2 text-zinc-400 hover:bg-white/10 hover:text-white"
                      >
                        <ArrowUpRightFromSquare className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => setDeletingApp(app)}
                        title="Delete"
                        className="inline-flex items-center justify-center rounded-lg p-2 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-400"
                      >
                        <TrashBin className="h-4 w-4" />
                      </button>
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

      {/* ---------- Modals ---------- */}
      {selectedApp && (
        <DetailsModal app={selectedApp} onClose={() => setSelectedApp(null)} />
      )}

      {deletingApp && (
        <DeleteModal
          app={deletingApp}
          onConfirm={handleDelete}
          onCancel={() => setDeletingApp(null)}
          isDeleting={isDeleting}
        />
      )}
    </div>
  );
}